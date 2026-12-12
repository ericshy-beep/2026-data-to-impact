#!/usr/bin/env node
/**
 * Static test suite for the 2026 review candidate.
 * Covers the six-moment structure, discretion, copy hygiene, links,
 * accessibility scaffolding, contrast, privacy and deployment readiness.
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
const EM_DASH = "\u2014";
const EN_DASH = "\u2013";

let passed = 0;
let failed = 0;
const tests = [];

function test(name, fn) {
  return { name, fn };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function assertEqual(actual, expected, message) {
  assert(actual === expected, `${message}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

const expectedMoments = [
  "Evaluating LLMs",
  "Designing Better Information Flows",
  "Building an Evidence Base for Public Safety",
  "From Records to a Working Prototype",
  "Semantic Disguises and Cognitive Firewalls",
  "Building Frank, Then Building With Him"
];
const expectedThemes = ["research", "innovation", "ai", "quality", "beyond"];

const html = await read("index.html");
const css = await read("assets/css/styles.css");
const appJs = await read("assets/js/app.js");
const contentJs = await read("assets/js/content.js");
const raulSvg = await read("assets/img/raul.svg");

const sandbox = { window: {} };
vm.runInNewContext(contentJs, sandbox, { filename: "content.js" });
const DATA = sandbox.window.YEAR_REVIEW;

/* ------------------------------------------------------------------ */
/* Content structure                                                   */
/* ------------------------------------------------------------------ */
tests.push(test("content model loads and is frozen", () => {
  assert(DATA && typeof DATA === "object", "window.YEAR_REVIEW is missing");
  assert(Object.isFrozen(DATA), "content model should be frozen");
}));

tests.push(test("metadata identifies the review and locale", () => {
  const meta = DATA.meta;
  assertEqual(meta.title, "2026: From Data to Impact", "title");
  assertEqual(meta.author, "Eric Shynnier", "author");
  assertEqual(meta.challenge, "Handshake Learn Challenge", "challenge");
  assertEqual(meta.deadline, "18 December 2026", "deadline");
  assertEqual(meta.language, "English", "language");
  assertEqual(meta.locale, "en", "locale");
  assertEqual(meta.version, "1.1.0-review", "version");
  assertDeepEqual(meta.availableLocales, ["en"], "available locales");
  assertDeepEqual(meta.pendingLocales, ["pt"], "pending locales");
  assert(/month references/i.test(meta.integrity), "integrity should explain month-level dating");
}));

function assertDeepEqual(actual, expected, message) {
  assertEqual(JSON.stringify(actual), JSON.stringify(expected), message);
}

tests.push(test("exactly six moments in the editorial order", () => {
  assertEqual(DATA.moments.length, 6, "moment count");
  assertDeepEqual(DATA.moments.map((m) => m.title), expectedMoments, "moment titles");
  DATA.moments.forEach((moment, index) => {
    assertEqual(moment.number, String(index + 1).padStart(2, "0"), `moment ${index + 1} number`);
    assert(moment.id.startsWith("moment-"), `moment ${index + 1} id`);
  });
}));

tests.push(test("each moment has month, why, contribution and result", () => {
  for (const moment of DATA.moments) {
    assert(moment.month && moment.monthShort && moment.period, `${moment.id}: month fields`);
    assert(moment.why.length > 20, `${moment.id}: why`);
    assert(moment.contribution.length >= 1 && moment.contribution.every((p) => p.length > 40), `${moment.id}: contribution`);
    assert(moment.result.length > 20, `${moment.id}: result`);
    assert(moment.keywords.length >= 2, `${moment.id}: keywords`);
    assert(Array.isArray(moment.themeLinks), `${moment.id}: theme links`);
  }
}));

tests.push(test("months match the supplied milestone references", () => {
  const [llms, flows, safety, prototype, firewalls, frank] = DATA.moments;
  assert(/February/.test(llms.month) && /November/.test(llms.period), "LLM work period");
  assert(/July/.test(flows.month), "information flows month");
  assert(/November/.test(safety.month) && /Throughout 2026/.test(safety.period) && /November/.test(safety.period), "public safety period");
  assert(/November/.test(prototype.month) && /Staged/.test(prototype.period) && /November/.test(prototype.period), "prototype period");
  assert(/December/.test(firewalls.month) && /2026/.test(firewalls.period) && /December/.test(firewalls.period), "firewall period");
  assert(/December 2026/.test(frank.month), "Frank month");
}));

tests.push(test("moment copy contains no exact day claims", () => {
  const dayPattern = new RegExp("\\b\\d{1,2}\\s+(January|February|March|April|May|June|July|August|September|October|November|December)\\b");
  for (const moment of DATA.moments) {
    const copy = [moment.month, moment.monthShort, moment.period, moment.why, ...moment.contribution, moment.result].join(" ");
    assert(!dayPattern.test(copy), `${moment.id}: exact day found`);
  }
}));

tests.push(test("Public Safety carries the authorized CRISP/UFMG highlight", () => {
  const safety = DATA.moments.find((m) => m.id === "moment-public-safety");
  const text = [safety.title, safety.why, ...safety.contribution, safety.result, JSON.stringify(safety.feature)].join(" ");
  for (const term of ["CRISP/UFMG", "Public Safety", "socioeducational", "Minas Gerais", "structured database", "collective result", "planning", "monitoring", "oversight", "validation", "November seminar"]) {
    assert(text.toLowerCase().includes(term.toLowerCase()), `Public Safety is missing: ${term}`);
  }
}));

tests.push(test("discretion: external platform and queue names are absent", async () => {
  const source = [contentJs, html, appJs].join("\n");
  assert(!/Terminal\s+Tasks/i.test(source), "former external platform name found");
  assert(!/Terminal\s+Tasks/i.test(await read("README.md")), "platform name found in README");
  assert(!/Terminal\s+Tasks/i.test(await read("REVIEW-NOTES.md")), "platform name found in review notes");
  assert(!/Ministry/i.test(contentJs), "generic ministry reference should not remain");
}));

tests.push(test("judgment exercise discloses the fictional citation after a choice", () => {
  const exercise = DATA.artifacts.judgment;
  assert(!/fictional/i.test(exercise.intro), "intro must not reveal the fictional citation");
  assert(/fictional/i.test(exercise.feedback.correct), "correct feedback must disclose the fictional citation");
  assert(/fictional/i.test(exercise.feedback.incorrect), "incorrect feedback must disclose the fictional citation");
  assert(/Administrative Circular 47-B/.test(exercise.options.find((o) => o.id === "a").text), "response A should carry the fictional citation");
  assertEqual(exercise.options.filter((o) => o.correct).length, 1, "one correct option");
}));

tests.push(test("illustrative artifacts are labelled", () => {
  assert(/Conceptual interface/i.test(DATA.artifacts.casePrototype.note), "prototype must be labelled conceptual");
  assert(/illustrative/i.test(DATA.artifacts.judgment.intro), "judgment exercise must be labelled illustrative");
  assert(/DEMO-0000/.test(JSON.stringify(DATA.artifacts.casePrototype)), "prototype should use a synthetic record id");
  assert(/Illustrative line art/i.test(DATA.artifacts.beyond.note), "Raul artwork must be labelled illustrative");
}));

tests.push(test("five thematic chapters, with Beyond as epilogue", () => {
  assertEqual(DATA.themes.length, 5, "theme count");
  assertDeepEqual(DATA.themes.map((t) => t.id), expectedThemes, "theme ids");
  for (const theme of DATA.themes) {
    assert(theme.kicker && theme.title && theme.deck, `${theme.id}: header`);
    assert(theme.narrative.length >= 2, `${theme.id}: narrative`);
    assert(theme.quote && theme.quote.text && theme.quote.context, `${theme.id}: quote`);
    if (!theme.epilogue) assert(theme.focus.length >= 3, `${theme.id}: focus areas`);
  }
  const beyond = DATA.themes.find((t) => t.id === "beyond");
  assert(beyond.epilogue === true, "Beyond should be the epilogue");
  assertEqual(beyond.artifact, "beyond-gallery", "Beyond gallery");
}));

tests.push(test("thread map connects the five themes", () => {
  assertEqual(DATA.threads.nodes.length, 5, "thread node count");
  for (const node of DATA.threads.nodes) {
    assert(expectedThemes.includes(node.chapter), `thread ${node.id} links to unknown theme ${node.chapter}`);
    assert(node.summary && node.detail, `thread ${node.id} missing copy`);
  }
}));

tests.push(test("all public copy avoids editorial em and en dashes", async () => {
  for (const [name, source] of Object.entries({ contentJs, html, appJs })) {
    assert(!source.includes(EM_DASH), `${name}: em dash found`);
    assert(!source.includes(EN_DASH), `${name}: en dash found`);
  }
  for (const file of ["README.md", "TEST-RESULTS.md", "CHANGELOG.md", "CONTENT-VALIDATION.md", "REVIEW-NOTES.md"]) {
    const source = await read(file);
    assert(!source.includes(EM_DASH), `${file}: em dash found`);
    assert(!source.includes(EN_DASH), `${file}: en dash found`);
  }
}));

tests.push(test("no placeholder or error text remains", () => {
  const source = contentJs + appJs + html;
  assert(!/\b(?:lorem ipsum|TODO|FIXME|undefined|NaN)\b|\[object Object\]/i.test(source), "placeholder/error text found");
}));

/* ------------------------------------------------------------------ */
/* Source structure and accessibility                                  */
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
  assert(/<title>2026: From Data to Impact/.test(html), "colon title");
}));

tests.push(test("static IDs are unique and anchors resolve", () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dupes = ids.filter((id, index) => ids.indexOf(id) !== index);
  assertEqual(dupes.length, 0, `duplicate ids: ${[...new Set(dupes)].join(", ")}`);
  const dynamic = new Set([
    ...DATA.moments.map((m) => m.id),
    ...DATA.themes.map((t) => t.id),
    "prototype-title", "judgment-title", "judgment-feedback"
  ]);
  for (const match of html.matchAll(/href="#([^"]+)"/g)) {
    assert(ids.includes(match[1]) || dynamic.has(match[1]), `missing anchor target #${match[1]}`);
  }
}));

tests.push(test("local assets exist and external resources are fonts only", async () => {
  const refs = [...html.matchAll(/(?:href|src)="([^"#]+)"/g)].map((m) => m[1]);
  for (const ref of refs) {
    if (/^(?:https?:|mailto:|tel:|data:)/.test(ref)) continue;
    assert(await exists(ref.split("?")[0]), `missing local asset: ${ref}`);
  }
  const urls = [...html.matchAll(/(?:href|src)="(https?:\/\/[^"]+)"/g)].map((m) => m[1]);
  assert(urls.length <= 3, `unexpected external resource count: ${urls.length}`);
  for (const url of urls) assert(/fonts\.(googleapis|gstatic)\.com/.test(url), `unexpected external host: ${url}`);
}));

tests.push(test("dialogs are labelled and buttons are typed", () => {
  assert(/id="menu-dialog"[^>]*aria-labelledby="menu-title"/.test(html), "menu dialog label");
  assert(/id="shortcuts-dialog"[^>]*aria-labelledby="shortcuts-title"/.test(html), "shortcuts dialog label");
  for (const match of html.matchAll(/<button\b[^>]*>/g)) {
    assert(/type="button"/.test(match[0]), `button missing type: ${match[0]}`);
  }
  assert(/<title[A-Za-z]*/.test(raulSvg) && /<desc/.test(raulSvg), "artwork needs title and description");
}));

tests.push(test("CSS includes accessibility and layout safeguards", () => {
  assert(/:focus-visible/.test(css), "visible focus styles");
  assert(/prefers-reduced-motion/.test(css), "reduced-motion support");
  assert(/@media print/.test(css), "print stylesheet");
  assert(/\.skip-link/.test(css), "skip link styling");
  assert(/overflow-x: clip/.test(css), "horizontal overflow guard");
  assert(/min-height: 44px|min-height: 48px/.test(css), "touch target sizing");
  assert(/\[hidden\]\s*\{\s*display:\s*none/.test(css), "hidden attribute override");
  assert(/scroll-padding-top/.test(css), "anchor scroll offset");
  assert(/repeat\(6,/.test(css), "six-column timeline");
  assert(/\.moment\s*\{[^}]*min-height:\s*100svh/s.test(css), "full-height moment sections");
}));

tests.push(test("dark-theme token pairs meet WCAG AA contrast", () => {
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

tests.push(test("no trackers, storage or third-party scripts", () => {
  assert(!/localStorage|sessionStorage|document\.cookie|gtag|analytics|dataLayer/i.test(appJs + html), "tracking/storage found");
  assert(!/<script[^>]+src="https?:/.test(html), "third-party script found");
}));

tests.push(test("language selector is not exposed without a full translation", () => {
  assertEqual(DATA.meta.availableLocales.join(","), "en", "available locales");
  assertDeepEqual(DATA.meta.pendingLocales, ["pt"], "pending locales");
  assert(!/lang-switch|data-lang=|data-language-switch/i.test(html), "language control should remain hidden or absent");
  assert(/<html lang="en"/.test(html), "document language");
}));

tests.push(test("content is separated from presentation", () => {
  assert(/window\.YEAR_REVIEW/.test(contentJs), "content model export");
  assert(!/<h2|class="chapter"/.test(contentJs), "presentation markup leaked into content.js");
  assert(/window\.YEAR_REVIEW/.test(appJs), "app reads the content model");
  assert(!/statusMarkup|evidence__item|status--pending/.test(appJs), "legacy evidence badges should be removed");
}));

/* ------------------------------------------------------------------ */
/* Delivery                                                            */
/* ------------------------------------------------------------------ */
tests.push(test("required delivery files exist", async () => {
  for (const file of ["README.md", "CHANGELOG.md", "TEST-RESULTS.md", "CONTENT-VALIDATION.md", "REVIEW-NOTES.md", ".nojekyll", "package.json"]) {
    assert(await exists(file), `missing delivery file: ${file}`);
  }
  const pkg = JSON.parse(await read("package.json"));
  assert(pkg.scripts && pkg.scripts.test && pkg.scripts.build, "package.json scripts are incomplete");
  const readme = await read("README.md");
  for (const match of readme.matchAll(/docs\/screenshots\/[a-z0-9-]+\.jpg/g)) {
    assert(await exists(match[0]), `README references a missing screenshot: ${match[0]}`);
  }
}));

tests.push(test("review notes list open items and approval status", async () => {
  const notes = await read("REVIEW-NOTES.md");
  assert(/open items/i.test(notes), "review notes should list open items");
  assert(/approval/i.test(notes), "review notes should mention approval");
  assert(/CRISP\/UFMG/.test(notes), "review notes should mention the authorized highlight");
  assert(/Portuguese/i.test(notes), "review notes should mention the Portuguese review");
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
console.log("\n2026 review candidate, static test suite\n");
for (const { name, fn } of tests) {
  try {
    await fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  } catch (error) {
    failed += 1;
    console.log(`  FAIL  ${name}`);
    console.log(`        ${error.message}`);
  }
}

console.log(`\n${passed} passed, ${failed} failed, ${tests.length} total\n`);
if (failed) process.exit(1);
