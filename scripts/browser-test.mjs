#!/usr/bin/env node
/**
 * Real-browser smoke test using headless Chrome over the DevTools Protocol.
 * No npm dependencies. Requires the preview server on http://127.0.0.1:4173.
 *
 *   node scripts/serve.mjs
 *   node scripts/browser-test.mjs
 *
 * Produces screenshots in docs/screenshots/.
 */
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.BASE_URL || "http://127.0.0.1:4173/";
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9333;
const shotDir = path.join(root, "docs", "screenshots");

const results = [];
let passed = 0;
let failed = 0;

function check(name, condition, detail = "") {
  if (condition) {
    passed += 1;
    results.push(`PASS  ${name}`);
    console.log(`  PASS  ${name}${detail ? " — " + detail : ""}`);
  } else {
    failed += 1;
    results.push(`FAIL  ${name}${detail ? " — " + detail : ""}`);
    console.log(`  FAIL  ${name}${detail ? " — " + detail : ""}`);
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForServer() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const response = await fetch(BASE);
      if (response.ok) return true;
    } catch {
      // keep waiting
    }
    await sleep(250);
  }
  return false;
}

function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(wsUrl);
    let nextId = 0;
    const pending = new Map();
    const eventHandlers = new Map();

    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const entry = pending.get(message.id);
        if (!entry) return;
        pending.delete(message.id);
        if (message.error) entry.reject(new Error(message.error.message));
        else entry.resolve(message.result);
        return;
      }
      (eventHandlers.get(message.method) || []).forEach((handler) => handler(message.params));
    };

    socket.onerror = () => reject(new Error("DevTools socket error"));

    socket.onopen = () => {
      const send = (method, params = {}) =>
        new Promise((res, rej) => {
          const id = ++nextId;
          pending.set(id, { resolve: res, reject: rej });
          socket.send(JSON.stringify({ id, method, params }));
        });
      const on = (method, handler) => {
        if (!eventHandlers.has(method)) eventHandlers.set(method, []);
        eventHandlers.get(method).push(handler);
      };
      const waitFor = (method, timeout = 15000) =>
        new Promise((res, rej) => {
          const timer = setTimeout(() => rej(new Error(`Timed out waiting for ${method}`)), timeout);
          on(method, (params) => {
            clearTimeout(timer);
            res(params);
          });
        });
      resolve({ send, on, waitFor, close: () => socket.close() });
    };
  });
}

async function main() {
  if (!(await waitForServer())) {
    console.error("Preview server is not reachable at " + BASE);
    console.error("Start it with: node scripts/serve.mjs");
    process.exit(1);
  }

  await mkdir(shotDir, { recursive: true });
  const profile = await mkdtemp(path.join(os.tmpdir(), "year-review-chrome-"));

  const chrome = spawn(CHROME, [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "about:blank"
  ], { stdio: "ignore" });

  let client;
  try {
    let version = null;
    for (let i = 0; i < 60; i += 1) {
      try {
        const response = await fetch(`http://127.0.0.1:${PORT}/json/version`);
        if (response.ok) { version = await response.json(); break; }
      } catch {
        // keep waiting
      }
      await sleep(250);
    }
    if (!version) throw new Error("Chrome DevTools endpoint did not start");

    const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    const page = list.find((target) => target.type === "page");
    if (!page) throw new Error("No page target available");

    client = await connect(page.webSocketDebuggerUrl);
    const errors = [];
    client.on("Runtime.exceptionThrown", (params) => {
      errors.push("Uncaught: " + (params.exceptionDetails?.exception?.description || params.exceptionDetails?.text));
    });
    client.on("Runtime.consoleAPICalled", (params) => {
      if (params.type === "error") {
        errors.push("console.error: " + params.args.map((arg) => arg.value || arg.description || "").join(" "));
      }
    });
    client.on("Log.entryAdded", (params) => {
      const entry = params.entry;
      if (entry.level === "error" && !/fonts\.(googleapis|gstatic)\.com/.test(entry.url || "")) {
        errors.push("Log: " + entry.text + (entry.url ? " [" + entry.url + "]" : ""));
      }
    });

    await client.send("Page.enable");
    await client.send("Runtime.enable");
    await client.send("Log.enable");
    await client.send("Emulation.setDeviceMetricsOverride", {
      width: 1440, height: 900, deviceScaleFactor: 1, mobile: false
    });

    const load = client.waitFor("Page.loadEventFired", 20000);
    await client.send("Page.navigate", { url: BASE });
    await load;
    await sleep(900);

    async function evaluate(expression) {
      const result = await client.send("Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true,
        userGesture: true
      });
      if (result.exceptionDetails) {
        throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
      }
      return result.result.value;
    }

    async function viewport(width, height, mobile = false) {
      await client.send("Emulation.setDeviceMetricsOverride", {
        width, height, deviceScaleFactor: mobile ? 2 : 1, mobile
      });
      await sleep(350);
    }

    async function press(key, code, keyCode, modifiers = 0) {
      const payload = {
        key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode, modifiers
      };
      await client.send("Input.dispatchKeyEvent", { type: "keyDown", ...payload });
      await client.send("Input.dispatchKeyEvent", { type: "keyUp", ...payload });
      await sleep(180);
    }

    async function screenshot(name, selector) {
      await evaluate(`if (document.activeElement && document.activeElement.blur) document.activeElement.blur();` +
        `document.documentElement.style.scrollBehavior='auto';` +
        (selector
          ? `(document.querySelector(${JSON.stringify(selector)})||document.body).scrollIntoView({block:'start'});`
          : `window.scrollTo(0,0);`));
      await sleep(650);
      const shot = await client.send("Page.captureScreenshot", { format: "jpeg", quality: 84, fromSurface: true });
      await writeFile(path.join(shotDir, name), Buffer.from(shot.data, "base64"));
    }

    /* ---------------------------------------------------------------- */
    console.log("\n2026 — From Data to Impact · browser suite\n");

    const basics = await evaluate(`(() => ({
      title: document.title,
      ready: window.YEAR_REVIEW_READY === true,
      chapters: document.querySelectorAll('.chapter').length,
      timeline: document.querySelectorAll('[data-timeline-index]').length,
      threads: document.querySelectorAll('[data-thread]').length,
      evidence: document.querySelectorAll('.evidence').length,
      h1: document.querySelectorAll('h1').length,
      main: document.querySelectorAll('main').length,
      fonts: document.fonts.status,
      duplicateIds: (() => {
        const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
        return [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
      })()
    }))()`);

    check("page boots and renders the content model", basics.ready === true, `fonts: ${basics.fonts}`);
    check("five chapters, five timeline stops, five thread nodes", basics.chapters === 5 && basics.timeline === 5 && basics.threads === 5);
    check("five evidence ledgers rendered", basics.evidence === 5);
    check("one h1, one main landmark", basics.h1 === 1 && basics.main === 1);
    check("no duplicate DOM ids", basics.duplicateIds.length === 0, basics.duplicateIds.join(", "));
    check("document title is correct", /2026 — From Data to Impact/.test(basics.title), basics.title);

    const a11y = await evaluate(`(() => {
      const ids = new Set([...document.querySelectorAll('[id]')].map((el) => el.id));
      const visible = (el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
      };
      const buttons = [...document.querySelectorAll('button')].filter(visible);
      const unnamed = buttons.filter((b) => !(b.innerText.trim() || b.getAttribute('aria-label') || b.getAttribute('title')));
      const images = [...document.querySelectorAll('img')];
      const missingAlt = images.filter((img) => !img.hasAttribute('alt'));
      const brokenImages = images.filter((img) => img.complete && img.naturalWidth === 0);
      const badLabelledby = [...document.querySelectorAll('[aria-labelledby]')]
        .filter((el) => el.getAttribute('aria-labelledby').split(/\\s+/).some((id) => !ids.has(id)));
      const badControls = [...document.querySelectorAll('[aria-controls]')]
        .filter((el) => el.getAttribute('aria-controls').split(/\\s+/).some((id) => !ids.has(id)));
      const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1]));
      let skip = false;
      for (let i = 1; i < headings.length; i += 1) if (headings[i] > headings[i - 1] + 1) skip = true;
      const radios = [...document.querySelectorAll('input[type=radio]')];
      const unlabelledInputs = radios.filter((input) => input.labels.length === 0);
      return {
        buttons: buttons.length, unnamed: unnamed.map((b) => b.outerHTML.slice(0, 120)),
        images: images.length, missingAlt: missingAlt.length, brokenImages: brokenImages.length,
        badLabelledby: badLabelledby.length, badControls: badControls.length,
        headingSkip: skip, unlabelledInputs: unlabelledInputs.length
      };
    })()`);

    check("every visible button has an accessible name", a11y.unnamed.length === 0, a11y.unnamed.join(" | "));
    check("images have alt text and load", a11y.missingAlt === 0 && a11y.brokenImages === 0, `${a11y.images} images`);
    check("ARIA references resolve", a11y.badLabelledby === 0 && a11y.badControls === 0);
    check("heading levels do not skip", a11y.headingSkip === false);
    check("radio inputs are labelled", a11y.unlabelledInputs === 0);

    const viewports = [
      [1440, 900, false], [1280, 800, false], [1024, 768, false],
      [768, 1024, true], [390, 844, true], [320, 700, true]
    ];
    for (const [width, height, mobile] of viewports) {
      await viewport(width, height, mobile);
      const layout = await evaluate(`({
        inner: innerWidth,
        scroll: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
        nav: getComputedStyle(document.querySelector('.site-nav')).display
      })`);
      check(`no horizontal overflow at ${width}x${height}`, layout.scroll <= layout.inner + 1 && layout.body <= layout.inner + 1,
        `scrollWidth ${layout.scroll}/${layout.inner}`);
      if (width <= 1120) {
        check(`desktop nav hidden at ${width}px`, layout.nav === "none");
      }
    }

    await viewport(1440, 900, false);
    await screenshot("desktop-hero.jpg");
    await screenshot("desktop-timeline.jpg", "#year");
    await screenshot("desktop-prototype.jpg", "#innovation .artifact");
    await screenshot("desktop-beyond.jpg", "#beyond .beyond");
    await screenshot("desktop-thread.jpg", "#thread");
    await screenshot("desktop-thread-map.jpg", "#thread .thread-map");
    await screenshot("desktop-research.jpg", "#research");
    await screenshot("desktop-judgment.jpg", "#quality .artifact");
    await screenshot("desktop-closing.jpg", "#notes");

    /* Timeline preview ------------------------------------------------ */
    await evaluate(`document.querySelector('[data-timeline-index="2"]').click()`);
    await sleep(350);
    const timeline = await evaluate(`({
      title: document.querySelector('#preview-title').textContent,
      pressed: [...document.querySelectorAll('[data-timeline-index]')].map((b) => b.getAttribute('aria-pressed'))
    })`);
    check("timeline preview updates on selection", timeline.title === "Building the cognitive firewall", timeline.title);
    check("timeline exposes a single pressed state", timeline.pressed.filter((v) => v === "true").length === 1);

    /* Prototype tabs -------------------------------------------------- */
    const tabs = await evaluate(`(() => {
      const tab = document.querySelector('#proto-tab-assessment');
      tab.click();
      return {
        selected: tab.getAttribute('aria-selected'),
        index: tab.tabIndex,
        hidden: document.querySelector('#proto-panel-assessment').hidden,
        oldHidden: document.querySelector('#proto-panel-intake').hidden
      };
    })()`);
    check("prototype tabs switch panels", tabs.selected === "true" && tabs.hidden === false && tabs.oldHidden === true);
    check("active tab is in the tab order", tabs.index === 0);

    /* Judgment exercise ---------------------------------------------- */
    const judgment = await evaluate(`(() => {
      const input = document.querySelector('input[value="b"]');
      input.click();
      document.querySelector('[data-judgment-reveal]').click();
      const feedback = document.querySelector('#judgment-feedback');
      return {
        state: feedback.dataset.state,
        text: feedback.textContent,
        correctClass: document.querySelector('[data-judgment-option="b"] .option__body').classList.contains('is-correct'),
        resetDisplay: getComputedStyle(document.querySelector('[data-judgment-reset]')).display,
        revealDisplay: getComputedStyle(document.querySelector('[data-judgment-reveal]')).display
      };
    })()`);
    check("judgment exercise gives correct feedback", judgment.state === "correct" && /Correct/.test(judgment.text), judgment.state);
    check("correct option is visually marked", judgment.correctClass === true);
    check("revealed state hides reveal button and shows reset", judgment.revealDisplay === "none" && judgment.resetDisplay !== "none");

    const reset = await evaluate(`(() => {
      document.querySelector('[data-judgment-reset]').click();
      return {
        text: document.querySelector('#judgment-feedback').textContent,
        revealHidden: document.querySelector('[data-judgment-reveal]').hidden,
        revealDisplay: getComputedStyle(document.querySelector('[data-judgment-reveal]')).display,
        resetDisplay: getComputedStyle(document.querySelector('[data-judgment-reset]')).display,
        classes: document.querySelectorAll('.option__body.is-correct, .option__body.is-incorrect').length
      };
    })()`);
    check("judgment exercise resets cleanly", reset.text === "" && reset.revealHidden === false && reset.classes === 0);
    check("reset state hides the reset button", reset.resetDisplay === "none" && reset.revealDisplay !== "none");

    /* Thread map ------------------------------------------------------ */
    const thread = await evaluate(`(() => {
      document.querySelector('[data-thread="quality"]').click();
      return {
        title: document.querySelector('#thread-detail-title').textContent,
        href: document.querySelector('#thread-detail-link').getAttribute('href'),
        pressed: document.querySelector('[data-thread="quality"]').getAttribute('aria-pressed')
      };
    })()`);
    check("thread map selection updates detail", thread.title === "Verification" && thread.href === "#quality" && thread.pressed === "true");

    /* Keyboard -------------------------------------------------------- */
    await client.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }]
    });
    await evaluate(`document.documentElement.style.scrollBehavior='';`);
    await sleep(200);
    const reduced = await evaluate(`(() => {
      const chapter = document.querySelector('#research');
      return {
        transition: getComputedStyle(chapter).transitionDuration,
        behavior: getComputedStyle(document.documentElement).scrollBehavior,
        orbit: getComputedStyle(document.querySelector('.orbit__spin')).animationDuration
      };
    })()`);
    check("reduced motion is honoured", reduced.behavior === "auto" && parseFloat(reduced.transition) < 0.01,
      `scroll-behavior: ${reduced.behavior}, transition: ${reduced.transition}, orbit: ${reduced.orbit}`);

    await evaluate(`window.scrollTo(0,0); document.body.focus();`);
    await press("3", "Digit3", 51);
    await sleep(500);
    const keyboardNav = await evaluate(`({
      active: document.activeElement && document.activeElement.id,
      y: Math.round(document.querySelector('#ai').getBoundingClientRect().top),
      current: document.querySelector('[data-nav="ai"]').getAttribute('aria-current'),
      fill: document.querySelector('#timeline-fill').style.getPropertyValue('--fill'),
      railWidth: document.querySelector('#progress-fill').getBoundingClientRect().width,
      railTransform: getComputedStyle(document.querySelector('#progress-fill')).transform
    })`);
    check("key 3 focuses the third chapter", keyboardNav.active === "ai", `active: ${keyboardNav.active}`);
    check("scroll position updates active navigation and timeline fill", keyboardNav.current === "true" && parseFloat(keyboardNav.fill) > 0,
      `current: ${keyboardNav.current}, fill: ${keyboardNav.fill}`);
    const railScale = parseFloat((keyboardNav.railTransform.match(/^matrix\(([^,]+)/) || [])[1] || "0");
    check("scroll progress rail is visible and advancing", keyboardNav.railWidth > 0 && railScale > 0 && railScale <= 1,
      `width: ${keyboardNav.railWidth}, scale: ${railScale}`);

    await press("m", "KeyM", 77);
    await sleep(250);
    const menuOpen = await evaluate(`document.querySelector('#menu-dialog').open`);
    check("M opens the contents dialog", menuOpen === true);
    await press("Escape", "Escape", 27);
    await sleep(250);
    const menuClosed = await evaluate(`({
      open: document.querySelector('#menu-dialog').open,
      focus: document.activeElement && document.activeElement.className
    })`);
    check("Escape closes the contents dialog", menuClosed.open === false);

    await press("?", "Slash", 191, 8);
    await sleep(250);
    const shortcutsOpen = await evaluate(`document.querySelector('#shortcuts-dialog').open`);
    check("? opens the keyboard guide", shortcutsOpen === true);
    await evaluate(`document.querySelector('#shortcuts-dialog').close()`);

    await press("m", "KeyM", 77);
    await sleep(200);
    await evaluate(`document.querySelector('#menu-list a[href="#quality"]').click()`);
    await sleep(450);
    const menuNav = await evaluate(`({
      open: document.querySelector('#menu-dialog').open,
      active: document.activeElement && document.activeElement.id,
      top: Math.round(document.querySelector('#quality').getBoundingClientRect().top)
    })`);
    check("menu links move focus to the destination", menuNav.open === false && menuNav.active === "quality", `active: ${menuNav.active}, top: ${menuNav.top}`);

    await client.send("Emulation.setEmulatedMedia", { features: [] });
    await sleep(200);

    /* Mobile ---------------------------------------------------------- */
    await viewport(390, 844, true);
    await evaluate(`document.documentElement.style.scrollBehavior='auto'; window.scrollTo(0,0);`);
    await sleep(400);
    await screenshot("mobile-hero.jpg");
    const mobile = await evaluate(`(() => {
      const menu = document.querySelector('[data-open-menu]');
      menu.click();
      return {
        open: document.querySelector('#menu-dialog').open,
        nav: getComputedStyle(document.querySelector('.site-nav')).display,
        menuVisible: menu.getBoundingClientRect().width > 0,
        overflow: document.documentElement.scrollWidth <= innerWidth + 1
      };
    })()`);
    check("mobile menu opens", mobile.open === true && mobile.menuVisible === true);
    check("mobile has no horizontal overflow", mobile.overflow === true);
    await screenshot("mobile-menu.jpg");
    await evaluate(`document.querySelector('#menu-dialog').close()`);
    await screenshot("mobile-timeline.jpg", "#year");
    await screenshot("mobile-chapter.jpg", "#research");

    /* Print ----------------------------------------------------------- */
    await client.send("Emulation.setEmulatedMedia", { media: "print" });
    await sleep(250);
    const print = await evaluate(`(() => {
      const header = getComputedStyle(document.querySelector('.site-header')).display;
      const body = getComputedStyle(document.body).backgroundColor;
      const chapters = document.querySelectorAll('.chapter').length;
      return { header, body, chapters };
    })()`);
    check("print mode hides navigation and keeps chapters", print.header === "none" && print.chapters === 5, `body ${print.body}`);
    await client.send("Emulation.setEmulatedMedia", { media: "screen" });

    /* Deep link ------------------------------------------------------- */
    await viewport(1440, 900, false);
    const deepLoad = client.waitFor("Page.loadEventFired", 20000);
    await client.send("Page.navigate", { url: BASE + "?deep-link=1#ai" });
    await deepLoad;
    await sleep(3000);
    const deepLink = await evaluate(`({
      hash: window.location.hash,
      top: Math.round(document.querySelector('#ai').getBoundingClientRect().top),
      scrollY: Math.round(window.scrollY),
      chapters: document.querySelectorAll('.chapter').length
    })`);
    check("direct chapter deep link lands on the target", deepLink.hash === "#ai" && deepLink.chapters === 5 && deepLink.top >= 0 && deepLink.top <= 140,
      `hash: ${deepLink.hash}, top: ${deepLink.top}, scrollY: ${deepLink.scrollY}`);

    /* Console --------------------------------------------------------- */
    await sleep(300);
    check("no uncaught errors or console errors", errors.length === 0, errors.slice(0, 3).join(" | "));

    console.log(`\n${passed} passed, ${failed} failed\n`);
    console.log("Screenshots: docs/screenshots/");

    await client.send("Browser.close").catch(() => {});
    client.close();
  } finally {
    try { chrome.kill(); } catch { /* ignore */ }
    await sleep(400);
    await rm(profile, { recursive: true, force: true }).catch(() => {});
  }

  if (failed) process.exit(1);
}

main().catch(async (error) => {
  console.error("\nBrowser test failed:", error.message);
  process.exit(1);
});
