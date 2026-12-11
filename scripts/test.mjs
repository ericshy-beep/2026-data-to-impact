#!/usr/bin/env node
/**
 * Static test suite for the year-in-review.
 * Covers content integrity, link integrity, accessibility scaffolding,
 * design-token contrast, privacy and deployment readiness.
 *
 * Usage: node scripts/test.mjs
 */
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFile(path.join(root, file), "utf8");
const exists = async (file) => Boolean(await stat(path.join(root, file)).catch(() => null));

let passed = 0;
let failed = 0;
const failures = [];

function test(name, fn) {
  return { name, fn };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function assertEqual(actual, expected, message) {
  assert(actual === expected, `${message}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

const tests = [];
const chapterIds = ["research", "innovation", "ai", "quality", "beyond"];

/* ------------------------------------------------------------------ */
/* Load source                                                         */
/* ------------------------------------------------------------------ */
const html = await read("index.html");
const css = await read("assets/css/styles.css");
const appJs = await read("assets/js/app.js");
const contentJs = await read("assets/js/content.js");
const raulSvg = await read("assets/img/raul.svg");

const sandbox = { window: {} };
vm.runInNewContext(contentJs, sandbox, { filename: "content.js" });
const DATA = sandbox.window.YEAR_REVIEW;

/* ------------------------------------------------------------------ */
/* Content integrity                                                   */
/* ------------------------------------------------------------------ */
tests.push(test("content model loads and is frozen", () => {
  assert(DATA && typeof DATA === "object", "window.YEAR_REVIEW is missing");
  assert(Object.isFrozen(DATA), "content model should be frozen");
}));

tests.push(test("required metadata is present", () => {
  const meta = DATA.meta;
  assertEqual(meta.author, "Eric Shynnier", "author");
  assertEqual(meta.challenge, "Handshake Learn Challenge", "challenge");
  assertEqual(meta.deadline, "18 December 2026", "deadline");
  assertEqual(meta.language, "English", "language");
  assertEqual(meta.year, "2026", "year");
  assert(/pending validation/i.test(meta.integrity), "integrity statement must mention pending validation");
  assert(meta.version && meta.contentAudit, "version and content audit date are required");
}));

tests.push(test("exactly five chapters in the expected order", () => {
  assertEqual(DATA.chapters.length, 5, "chapter count");
  assertEqual(DATA.chapters.map((c) => c.id).join(","), chapterIds.join(","), "chapter ids/order");
  DATA.chapters.forEach((chapter, index) => {
    assertEqual(chapter.number, String(index + 1).padStart(2, "0"), `chapter ${index + 1} number`);
  });
}));

tests.push(test("every chapter has complete narrative fields", () => {
  for (const chapter of DATA.chapters) {
    assert(chapter.kicker && chapter.title && chapter.deck, `${chapter.id}: header fields`);
    assert(chapter.keywords.length >= 2, `${chapter.id}: keywords`);
    assert(chapter.narrative.length >= 2 && chapter.narrative.every((p) => p.length > 60), `${chapter.id}: narrative`);
    assert(chapter.focus.length >= 3, `${chapter.id}: focus areas`);
    assert(chapter.evidence.length >= 3, `${chapter.id}: evidence ledger`);
    assert(chapter.quote && chapter.quote.text && chapter.quote.context, `${chapter.id}: quote`);
    assert(chapter.accent === "gold" || chapter.accent === "cyan", `${chapter.id}: accent`);
  }
}));

tests.push(test("evidence uses only valid statuses and documented notes", () => {
  const allowed = new Set(Object.keys(DATA.meta.statusLabels));
  for (const chapter of DATA.chapters) {
    for (const item of chapter.evidence) {
      assert(allowed.has(item.status), `${chapter.id}: invalid status ${item.status}`);
      assert(item.note.length > 20, `${chapter.id}: evidence note too short`);
      assert(!/\d/.test(item.claim), `${chapter.id}: evidence claim contains an unverified number: ${item.claim}`);
    }
  }
}));

tests.push(test("chapter prose contains no fabricated percentages or metrics", () => {
  for (const chapter of DATA.chapters) {
    const text = [chapter.deck, ...chapter.narrative, ...chapter.focus.map((f) => f.text)].join(" ");
    assert(!/\d+(?:\.\d+)?\s*%/.test(text), `${chapter.id}: percentage found in prose`);
    assert(!/\b(?:award|winner|ranked|million)\b/i.test(text), `${chapter.id}: unsupported achievement language found`);
  }
}));

tests.push(test("illustrative artifacts are explicitly labelled", () => {
  assert(/Conceptual interface/i.test(DATA.artifacts.casePrototype.note), "prototype must be labelled conceptual");
  assert(/illustrative/i.test(DATA.artifacts.judgment.intro), "judgment exercise must be labelled illustrative");
  assert(DATA.artifacts.judgment.options.filter((o) => o.correct).length === 1, "judgment needs exactly one correct option");
  assert(/DEMO-0000/.test(JSON.stringify(DATA.artifacts.casePrototype)), "prototype should use a synthetic record id");
}));

tests.push(test("thread map links resolve to chapters", () => {
  assertEqual(DATA.threads.nodes.length, 5, "thread node count");
  for (const node of DATA.threads.nodes) {
    assert(chapterIds.includes(node.chapter), `thread ${node.id} links to unknown chapter ${node.chapter}`);
    assert(node.summary && node.detail, `thread ${node.id} missing copy`);
  }
}));

tests.push(test("beyond-work section names Raul without extra personal data", () => {
  const raul = DATA.artifacts.beyond.items.find((item) => /Raul/i.test(item.title));
  assert(raul && raul.featured, "Raul card must exist and be featured");
  assert(/illustrative/i.test(DATA.artifacts.beyond.note), "artwork must be labelled illustrative");
}));

tests.push(test("no placeholder or error text remains", () => {
  const source = contentJs + appJs + html;
  assert(!/\b(?:lorem ipsum|TODO|FIXME|undefined|NaN)\b|\[object Object\]/i.test(source), "placeholder/error text found");
}));

/* ------------------------------------------------------------------ */
/* Syntax + structure                                                  */
/* ------------------------------------------------------------------ */
tests.push(test("JavaScript parses without syntax errors", () => {
  new vm.Script(contentJs, { filename: "content.js" });
  new vm.Script(appJs, { filename: "app.js" });
}));

tests.push(test("HTML has one h1 and required landmarks", () => {
  const h1s = html.match(/<h1\b/g) || [];
  assertEqual(h1s.length, 1, "h1 count");
  assert(/<main\b[^>]*id="main"/.test(html), "main landmark with id");
  assert(/class="skip-link"[^>]*href="#main"/.test(html), "skip link");
  assert(/<header\b/.test(html) && /<footer\b/.test(html), "header/footer landmarks");
  assert(/<html lang="en"/.test(html), "lang attribute");
  assert(/name="viewport"/.test(html), "viewport meta");
}));

tests.push(test("static IDs are unique", () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dupes = ids.filter((id, index) => ids.indexOf(id) !== index);
  assertEqual(dupes.length, 0, `duplicate ids: ${[...new Set(dupes)].join(", ")}`);
}));

tests.push(test("all static anchors resolve", () => {
  const dynamicAnchors = new Set([
    ...chapterIds,
    "proto-panel-intake", "proto-panel-assessment", "proto-panel-decision",
    "judgment-feedback"
  ]);
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const match of html.matchAll(/href="#([^"]+)"/g)) {
    assert(ids.has(match[1]) || dynamicAnchors.has(match[1]), `missing anchor target #${match[1]}`);
  }
}));

tests.push(test("all local asset references exist", async () => {
  const refs = [...html.matchAll(/(?:href|src)="([^"#]+)"/g)].map((m) => m[1]);
  for (const ref of refs) {
    if (/^(?:https?:|mailto:|tel:|data:)/.test(ref)) continue;
    assert(await exists(ref.split("?")[0]), `missing local asset: ${ref}`);
  }
  for (const match of appJs.matchAll(/(assets\/img\/[a-z0-9._-]+)/gi)) {
    assert(await exists(match[1]), `missing image referenced by app.js: ${match[1]}`);
  }
}));

tests.push(test("dialogs are labelled and buttons are typed", () => {
  assert(/id="menu-dialog"[^>]*aria-labelledby="menu-title"/.test(html), "menu dialog label");
  assert(/id="shortcuts-dialog"[^>]*aria-labelledby="shortcuts-title"/.test(html), "shortcuts dialog label");
  for (const match of html.matchAll(/<button\b[^>]*>/g)) {
    assert(/type="button"/.test(match[0]), `button missing type: ${match[0]}`);
  }
  assert(/<title[A-Za-z]*/.test(raulSvg) && /<desc/.test(raulSvg), "artwork needs title and description");
}));

tests.push(test("external resources are limited to fonts", () => {
  const urls = [...html.matchAll(/(?:href|src)="(https?:\/\/[^"]+)"/g)].map((m) => m[1]);
  assert(urls.length <= 3, `unexpected external resource count: ${urls.length}`);
  for (const url of urls) {
    assert(/fonts\.(googleapis|gstatic)\.com/.test(url), `unexpected external host: ${url}`);
  }
}));

/* ------------------------------------------------------------------ */
/* Accessibility + design system                                       */
/* ------------------------------------------------------------------ */
tests.push(test("CSS includes accessibility and print safeguards", () => {
  assert(/:focus-visible/.test(css), "visible focus styles");
  assert(/prefers-reduced-motion/.test(css), "reduced-motion support");
  assert(/@media print/.test(css), "print stylesheet");
  assert(/\.skip-link/.test(css), "skip link styling");
  assert(/overflow-x: clip/.test(css), "horizontal overflow guard");
  assert(/min-height: 44px|min-height: 48px/.test(css), "touch target sizing");
  assert(/\[hidden\]\s*\{\s*display:\s*none/.test(css), "hidden attribute must override component display");
  assert(/scroll-padding-top/.test(css), "anchor scroll offset");
}));

tests.push(test("dark-theme text tokens meet WCAG AA contrast", () => {
  const values = Object.fromEntries(
    [...css.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]])
  );
  const luminance = (hex) => {
    const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const ratio = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const pairs = [
    ["ink", "bg"], ["ink-muted", "bg"], ["ink-faint", "bg"],
    ["gold", "bg"], ["cyan", "bg"], ["warn", "bg"], ["bg", "gold"]
  ];
  for (const [fg, bg] of pairs) {
    assert(values[fg] && values[bg], `missing token ${fg} or ${bg}`);
    const value = ratio(values[fg], values[bg]);
    assert(value >= 4.5, `${fg} on ${bg} contrast is ${value.toFixed(2)} (needs 4.5)`);
  }
}));

tests.push(test("interactive components expose ARIA semantics", () => {
  assert(/role="tablist"/.test(appJs), "tablist");
  assert(/role="tabpanel"/.test(appJs), "tabpanel");
  assert(/aria-selected/.test(appJs), "tab selected state");
  assert(/aria-pressed/.test(appJs), "toggle state");
  assert(/aria-live/.test(html), "live region");
  assert(/aria-current/.test(appJs), "current navigation state");
  assert(/preventDefault/.test(appJs) && /ArrowRight/.test(appJs), "keyboard interaction");
}));

tests.push(test("no trackers, storage or third-party scripts", () => {
  assert(!/localStorage|sessionStorage|document\.cookie|gtag|analytics|dataLayer/i.test(appJs + html), "tracking/storage found");
  assert(!/<script[^>]+src="https?:/.test(html), "third-party script found");
}));

tests.push(test("content is separated from presentation", () => {
  assert(/window\.YEAR_REVIEW/.test(contentJs), "content model export");
  assert(!/<h2|class="chapter"/.test(contentJs), "presentation markup leaked into content.js");
  assert(/window\.YEAR_REVIEW/.test(appJs), "app reads the content model");
}));

/* ------------------------------------------------------------------ */
/* Delivery                                                            */
/* ------------------------------------------------------------------ */
tests.push(test("required delivery files exist", async () => {
  for (const file of ["README.md", "CHANGELOG.md", "TEST-RESULTS.md", "CONTENT-VALIDATION.md", ".nojekyll", "package.json"]) {
    assert(await exists(file), `missing delivery file: ${file}`);
  }
  const pkg = JSON.parse(await read("package.json"));
  assert(pkg.scripts && pkg.scripts.test && pkg.scripts.build, "package.json scripts are incomplete");
  const readme = await read("README.md");
  for (const match of readme.matchAll(/docs\/screenshots\/[a-z0-9-]+\.jpg/g)) {
    assert(await exists(match[0]), `README references a missing screenshot: ${match[0]}`);
  }
}));

tests.push(test("GitHub Pages workflow is present and safe", async () => {
  assert(await exists(".github/workflows/deploy.yml"), "deploy workflow missing");
  const workflow = await read(".github/workflows/deploy.yml");
  assert(/actions\/deploy-pages@/.test(workflow), "deploy-pages action missing");
  assert(/path:\s*dist/.test(workflow), "artifact path missing");
  assert(/permissions:/.test(workflow), "permissions block missing");
}));

/* ------------------------------------------------------------------ */
/* Run                                                                 */
/* ------------------------------------------------------------------ */
console.log("\n2026 — From Data to Impact · static test suite\n");
for (const { name, fn } of tests) {
  try {
    await fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  } catch (error) {
    failed += 1;
    failures.push({ name, message: error.message });
    console.log(`  FAIL  ${name}`);
    console.log(`        ${error.message}`);
  }
}

console.log(`\n${passed} passed, ${failed} failed, ${tests.length} total\n`);
if (failed) {
  process.exit(1);
}
