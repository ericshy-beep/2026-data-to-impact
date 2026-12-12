#!/usr/bin/env node
/**
 * Real-browser smoke test for the review candidate.
 * Headless Chrome over the DevTools Protocol, no npm dependencies.
 *
 *   node scripts/serve.mjs
 *   node scripts/browser-test.mjs
 *
 * Produces screenshots in docs/screenshots/.
 */
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, rm, writeFile, readdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.BASE_URL || "http://127.0.0.1:4173/";
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9333;
const shotDir = path.join(root, "docs", "screenshots");

let passed = 0;
let failed = 0;

function check(name, condition, detail = "") {
  if (condition) {
    passed += 1;
    console.log(`  PASS  ${name}${detail ? " — " + detail : ""}`);
  } else {
    failed += 1;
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
  for (const file of await readdir(shotDir).catch(() => [])) {
    if (file.endsWith(".jpg")) await rm(path.join(shotDir, file), { force: true });
  }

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
      await sleep(550);
      const shot = await client.send("Page.captureScreenshot", { format: "jpeg", quality: 84, fromSurface: true });
      await writeFile(path.join(shotDir, name), Buffer.from(shot.data, "base64"));
    }

    console.log("\n2026 review candidate, browser suite\n");

    const basics = await evaluate(`(() => ({
      title: document.title,
      ready: window.YEAR_REVIEW_READY === true,
      moments: document.querySelectorAll('.moment').length,
      themes: document.querySelectorAll('#themes-list .theme').length,
      epilogue: document.querySelectorAll('.epilogue').length,
      timeline: document.querySelectorAll('[data-timeline-index]').length,
      threadNodes: document.querySelectorAll('[data-thread]').length,
      headerLinks: document.querySelectorAll('.site-nav a').length,
      evidence: document.querySelectorAll('.evidence, .status, .evidence__item').length,
      h1: document.querySelectorAll('h1').length,
      main: document.querySelectorAll('main').length,
      lang: document.documentElement.lang,
      langControl: !!document.querySelector('[data-lang], .lang-switch, #lang-switch'),
      duplicateIds: (() => {
        const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
        return [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
      })()
    }))()`);

    check("page boots and renders the review model", basics.ready === true);
    check("six moments and six timeline stops", basics.moments === 6 && basics.timeline === 6, `${basics.moments}/${basics.timeline}`);
    check("four thematic chapters plus the Beyond epilogue", basics.themes === 4 && basics.epilogue === 1, `${basics.themes}/${basics.epilogue}`);
    check("five thread nodes and six header links", basics.threadNodes === 5 && basics.headerLinks === 6);
    check("legacy evidence badges are gone", basics.evidence === 0);
    check("one h1, one main, no duplicate ids", basics.h1 === 1 && basics.main === 1 && basics.duplicateIds.length === 0);
    check("English document language and no language control", basics.lang === "en" && basics.langControl === false);
    check("document title uses the review title", /2026: From Data to Impact/.test(basics.title), basics.title);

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
      return {
        unnamed: unnamed.map((b) => b.outerHTML.slice(0, 120)),
        missingAlt: missingAlt.length,
        brokenImages: brokenImages.length,
        badLabelledby: badLabelledby.length,
        badControls: badControls.length,
        headingSkip: skip,
        unlabelledInputs: radios.filter((input) => input.labels.length === 0).length
      };
    })()`);

    check("every visible button has an accessible name", a11y.unnamed.length === 0, a11y.unnamed.join(" | "));
    check("images have alt text and load when visible", a11y.missingAlt === 0 && a11y.brokenImages === 0);
    check("ARIA references resolve", a11y.badLabelledby === 0 && a11y.badControls === 0);
    check("heading levels do not skip", a11y.headingSkip === false);
    check("radio inputs are labelled", a11y.unlabelledInputs === 0);

    await viewport(1440, 900, false);
    const momentHeights = await evaluate(`[...document.querySelectorAll('.moment')].map((el) => Math.round(el.getBoundingClientRect().height))`);
    check("each moment has full-screen visual space on desktop", Math.min(...momentHeights) >= 855, momentHeights.join(", "));

    for (const [width, height, mobile] of [[1440, 900, false], [1280, 800, false], [1024, 768, false], [900, 1000, true], [768, 1024, true], [390, 844, true], [320, 700, true]]) {
      await viewport(width, height, mobile);
      const layout = await evaluate(`({
        inner: innerWidth,
        scroll: document.documentElement.scrollWidth,
        body: document.body.scrollWidth
      })`);
      check(`no horizontal overflow at ${width}x${height}`, layout.scroll <= layout.inner + 1 && layout.body <= layout.inner + 1,
        `scrollWidth ${layout.scroll}/${layout.inner}`);
    }

    await viewport(1440, 900, false);
    await screenshot("desktop-hero.jpg");
    await screenshot("desktop-timeline.jpg", "#year");
    await screenshot("desktop-moment-llms.jpg", "#moment-llms");
    await screenshot("desktop-moment-public-safety.jpg", "#moment-public-safety");
    await screenshot("desktop-public-safety-feature.jpg", "#moment-public-safety .moment__feature");
    await screenshot("desktop-moment-prototype.jpg", "#moment-prototype");
    await screenshot("desktop-prototype-artifact.jpg", "#moment-prototype .artifact");
    await screenshot("desktop-moment-frank.jpg", "#moment-frank");
    await screenshot("desktop-frank-feature.jpg", "#moment-frank .moment__feature");
    await screenshot("desktop-themes.jpg", "#themes");
    await screenshot("desktop-epilogue.jpg", "#beyond");
    await screenshot("desktop-epilogue-gallery.jpg", "#beyond .artifact");
    await screenshot("desktop-closing.jpg", "#notes");

    const normalMotion = await evaluate(`(() => ({
      orbitName: getComputedStyle(document.querySelector('.orbit__spin')).animationName,
      orbitDuration: getComputedStyle(document.querySelector('.orbit__spin')).animationDuration,
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior
    }))()`);
    check("opening orbit animation runs with normal motion", normalMotion.orbitName === "orbit-drift" && parseFloat(normalMotion.orbitDuration) > 1,
      `${normalMotion.orbitName}, ${normalMotion.orbitDuration}`);

    await client.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }]
    });
    await evaluate(`document.documentElement.style.scrollBehavior='';`);
    await sleep(200);
    const reducedMotion = await evaluate(`(() => ({
      behavior: getComputedStyle(document.documentElement).scrollBehavior,
      transition: getComputedStyle(document.querySelector('.moment')).transitionDuration,
      orbit: getComputedStyle(document.querySelector('.orbit__spin')).animationDuration
    }))()`);
    check("reduced motion is honoured", reducedMotion.behavior === "auto" && parseFloat(reducedMotion.transition) < 0.01 && parseFloat(reducedMotion.orbit) < 0.01,
      `scroll ${reducedMotion.behavior}, transition ${reducedMotion.transition}, orbit ${reducedMotion.orbit}`);
    await screenshot("desktop-hero-reduced.jpg");
    await client.send("Emulation.setEmulatedMedia", { features: [] });
    await sleep(200);

    await evaluate(`document.querySelector('[data-timeline-index="2"]').click()`);
    await sleep(350);
    const timeline = await evaluate(`({
      title: document.querySelector('#preview-title').textContent,
      pressed: [...document.querySelectorAll('[data-timeline-index]')].map((b) => b.getAttribute('aria-pressed')),
      link: document.querySelector('#preview-link').getAttribute('href')
    })`);
    check("timeline preview updates on selection", timeline.title === "Building an Evidence Base for Public Safety" && timeline.link === "#moment-public-safety", timeline.title);
    check("timeline exposes a single pressed state", timeline.pressed.filter((v) => v === "true").length === 1);

    const judgmentBefore = await evaluate(`({
      intro: document.querySelector('.judgment__intro').textContent,
      feedback: document.querySelector('#judgment-feedback').textContent
    })`);
    check("judgment intro does not reveal the fictional citation", !/fictional/i.test(judgmentBefore.intro));

    const judgmentWrong = await evaluate(`(() => {
      const input = document.querySelector('input[value="a"]');
      input.click();
      document.querySelector('[data-judgment-reveal]').click();
      const feedback = document.querySelector('#judgment-feedback');
      return { state: feedback.dataset.state, text: feedback.textContent };
    })()`);
    check("judgment gives incorrect feedback for the fluent answer", judgmentWrong.state === "incorrect");
    check("fictional citation is disclosed after a wrong choice", /fictional/i.test(judgmentWrong.text));

    const judgmentReset = await evaluate(`(() => {
      document.querySelector('[data-judgment-reset]').click();
      return { text: document.querySelector('#judgment-feedback').textContent, reset: getComputedStyle(document.querySelector('[data-judgment-reset]')).display };
    })()`);
    check("judgment reset clears the feedback and hides reset", judgmentReset.text === "" && judgmentReset.reset === "none");

    const judgmentRight = await evaluate(`(() => {
      const input = document.querySelector('input[value="b"]');
      input.click();
      document.querySelector('[data-judgment-reveal]').click();
      const feedback = document.querySelector('#judgment-feedback');
      return { state: feedback.dataset.state, text: feedback.textContent, correct: document.querySelector('[data-judgment-option="b"] .option__body').classList.contains('is-correct') };
    })()`);
    check("judgment gives correct feedback for the careful answer", judgmentRight.state === "correct" && judgmentRight.correct === true);
    check("fictional citation is disclosed after the correct choice", /fictional/i.test(judgmentRight.text));

    const tabs = await evaluate(`(() => {
      const tab = document.querySelector('#proto-tab-assessment');
      tab.click();
      return { selected: tab.getAttribute('aria-selected'), hidden: document.querySelector('#proto-panel-assessment').hidden, old: document.querySelector('#proto-panel-intake').hidden };
    })()`);
    check("prototype tabs switch panels", tabs.selected === "true" && tabs.hidden === false && tabs.old === true);

    await evaluate(`document.querySelector('[data-thread="quality"]').click()`);
    const thread = await evaluate(`({
      title: document.querySelector('#thread-detail-title').textContent,
      href: document.querySelector('#thread-detail-link').getAttribute('href')
    })`);
    check("thread map selection updates the theme detail", thread.title === "Verification" && thread.href === "#quality");

    await client.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: "reduce" }]
    });
    await evaluate(`document.documentElement.style.scrollBehavior=''; window.scrollTo(0,0);`);
    await press("3", "Digit3", 51);
    await sleep(500);
    const keyboard = await evaluate(`({
      active: document.activeElement && document.activeElement.id,
      nav: document.querySelector('[data-nav="moments"]').getAttribute('aria-current'),
      fill: document.querySelector('#timeline-fill').style.getPropertyValue('--fill')
    })`);
    check("key 3 focuses the Public Safety moment", keyboard.active === "moment-public-safety", `active: ${keyboard.active}`);
    check("scroll position updates the Moments navigation and timeline fill", keyboard.nav === "true" && parseFloat(keyboard.fill) > 0,
      `nav: ${keyboard.nav}, fill: ${keyboard.fill}`);

    await press("m", "KeyM", 77);
    await sleep(250);
    const menuOpen = await evaluate(`({
      open: document.querySelector('#menu-dialog').open,
      groups: document.querySelectorAll('#menu-list .menu-group').length,
      moments: document.querySelectorAll('#menu-list a[href^="#moment-"]').length
    })`);
    check("M opens the contents dialog with grouped six-moment navigation", menuOpen.open === true && menuOpen.groups === 4 && menuOpen.moments === 6);
    await press("Escape", "Escape", 27);
    await sleep(200);

    await press("?", "Slash", 191, 8);
    await sleep(200);
    const shortcutsOpen = await evaluate(`document.querySelector('#shortcuts-dialog').open`);
    check("? opens the keyboard guide", shortcutsOpen === true);
    await evaluate(`document.querySelector('#shortcuts-dialog').close()`);
    await client.send("Emulation.setEmulatedMedia", { features: [] });

    await viewport(390, 844, true);
    await evaluate(`document.documentElement.style.scrollBehavior='auto'; window.scrollTo(0,0);`);
    await sleep(400);
    await screenshot("mobile-hero.jpg");
    await screenshot("mobile-timeline.jpg", "#year");
    await screenshot("mobile-moment.jpg", "#moment-public-safety");
    const mobile = await evaluate(`(() => {
      const menu = document.querySelector('[data-open-menu]');
      menu.click();
      return {
        open: document.querySelector('#menu-dialog').open,
        menuVisible: menu.getBoundingClientRect().width > 0,
        overflow: document.documentElement.scrollWidth <= innerWidth + 1,
        timelineColumns: getComputedStyle(document.querySelector('.timeline__track')).gridTemplateColumns.split(' ').length
      };
    })()`);
    check("mobile menu opens and has no horizontal overflow", mobile.open === true && mobile.menuVisible === true && mobile.overflow === true);
    check("mobile timeline uses a single-column stack", mobile.timelineColumns === 1);
    await screenshot("mobile-menu.jpg");
    await evaluate(`document.querySelector('#menu-dialog').close()`);

    await client.send("Emulation.setEmulatedMedia", { media: "print" });
    await sleep(250);
    const print = await evaluate(`(() => ({
      header: getComputedStyle(document.querySelector('.site-header')).display,
      moments: document.querySelectorAll('.moment').length,
      themes: document.querySelectorAll('.theme').length,
      epilogue: document.querySelectorAll('.epilogue').length,
      body: getComputedStyle(document.body).backgroundColor
    }))()`);
    check("print mode hides navigation and keeps the narrative", print.header === "none" && print.moments === 6 && print.themes === 4 && print.epilogue === 1, print.body);
    await client.send("Emulation.setEmulatedMedia", { media: "screen" });

    await viewport(1440, 900, false);
    const deepLoad = client.waitFor("Page.loadEventFired", 20000);
    await client.send("Page.navigate", { url: BASE + "?deep-link=1#moment-public-safety" });
    await deepLoad;
    await sleep(1400);
    const deepLink = await evaluate(`({
      hash: window.location.hash,
      top: Math.round(document.querySelector('#moment-public-safety').getBoundingClientRect().top),
      moments: document.querySelectorAll('.moment').length
    })`);
    check("direct moment deep link lands on the target", deepLink.hash === "#moment-public-safety" && deepLink.moments === 6 && deepLink.top >= 0 && deepLink.top <= 150,
      `top: ${deepLink.top}`);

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

main().catch((error) => {
  console.error("\nBrowser test failed:", error.message);
  process.exit(1);
});
