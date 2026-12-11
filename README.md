# 2026 — From Data to Impact

An interactive, editorial year-in-review by **Eric Shynnier**, built for the **Handshake Learn Challenge** (deadline: 18 December 2026).

The experience follows five movements — Research, Innovation, Artificial Intelligence, Quality Assurance and Beyond Work — through a dark graphite, gold-and-cyan editorial interface. It is a standalone static site with no framework, no build-time dependency and no tracking.

> **Live site:** https://ericshy-beep.github.io/2026-data-to-impact/
> **Repository:** https://github.com/ericshy-beep/2026-data-to-impact

Published on 11 December 2026 via GitHub Actions and GitHub Pages.

## Preview

![Desktop hero: 2026, From Data to Impact](docs/screenshots/desktop-hero.jpg)

![Mobile hero](docs/screenshots/mobile-hero.jpg)

More views: [timeline](docs/screenshots/desktop-timeline.jpg) · [case-management artifact](docs/screenshots/desktop-prototype.jpg) · [judgment exercise](docs/screenshots/desktop-judgment.jpg) · [thread map](docs/screenshots/desktop-thread-map.jpg) · [beyond work](docs/screenshots/desktop-beyond.jpg) · [mobile menu](docs/screenshots/mobile-menu.jpg).

---

## What is inside

- **Five narrative chapters** rendered from a single content model (`assets/js/content.js`).
- **Interactive timeline** with live chapter previews and a scroll-linked progress line.
- **Thread map** that shows how research, systems, AI, verification and personal attention connect.
- **Illustrative Digital Case Management walkthrough** with accessible tabs and a synthetic record (`DEMO-0000`).
- **Human-judgment exercise** on AI evaluation, with keyboard-accessible selection and feedback.
- **Beyond-work gallery**, including an original SVG portrait of Raul, the Rottweiler.
- **Keyboard command set** (`1–5`, `J/K`, `T`, `M`, `?`) and a shortcut guide.
- **Data-integrity ledger** on every chapter. Unverified specifics are marked *Pending validation*.
- **Print stylesheet** for a clean PDF export.
- **Responsive layout** from 320 px through large desktop, without horizontal scroll.
- **Reduced-motion support**, visible focus states, skip link, landmarks and 44 px+ touch targets.

No achievements, metrics, dates or institutional details about the author's work have been invented. The labelled judgment exercise contains a fictional citation for teaching purposes; all reported scope comes from the author's brief, and anything more specific is explicitly deferred.

---

## Stack

| Layer | Choice |
| --- | --- |
| Markup | HTML5, semantic landmarks and native `<dialog>` |
| Styling | Modern CSS (custom properties, grid, `clamp()`, container-free responsive layout) |
| Behaviour | Vanilla JavaScript (ES2017+), no framework |
| Fonts | Google Fonts (Instrument Serif, Inter, IBM Plex Mono) with system fallbacks |
| Build | Node.js scripts only — `build.mjs`, `test.mjs`, `browser-test.mjs`, `serve.mjs` |
| Hosting | GitHub Pages (static, relative paths) |

Runtime dependencies: **none**. Dev dependencies: **none**.

---

## Project structure

```text
2026-data-to-impact/
  index.html                  # Static shell: hero, timeline, chapters container, footer
  assets/
    css/styles.css            # Design tokens, layout, responsive, print
    js/content.js             # Chapter narratives, claims, statuses, metadata
    js/app.js                 # Rendering + interactions
    img/
      favicon.svg
      raul.svg                # Original editorial line illustration
  scripts/
    build.mjs                 # Validates, then copies deployable files to dist/
    test.mjs                  # Static integrity / accessibility / contrast tests
    browser-test.mjs          # Headless Chrome smoke test + screenshots
    serve.mjs                 # Zero-dependency local preview server
  .github/workflows/deploy.yml
  .nojekyll
  .gitignore
  package.json
  README.md
  CHANGELOG.md
  TEST-RESULTS.md
  CONTENT-VALIDATION.md
  docs/screenshots/           # Browser-test evidence
  dist/                       # Production build (included; rebuilt by CI)
```

### Content / presentation separation

All chapter narratives, evidence statements, statuses, quotes, artifact text and metadata live in `window.YEAR_REVIEW` in `assets/js/content.js`. `app.js` renders and wires behaviour; `styles.css` owns presentation. The hero, thesis and section framing copy remain in `index.html` so the page has meaningful no-JavaScript and search-engine content; key metadata is synchronised from the content model at boot. To update the story, edit the content model — not the markup.

Content statuses:

- `documented` → “Documented in brief”: the scope is named in the author's brief.
- `pending` → “Pending validation”: the specific date, metric, artifact, method or outcome is not yet verified.

See `CONTENT-VALIDATION.md` before adding any new claim.

---

## Local development

Requirements: **Node.js 18+** (tested on Node 26). No install step.

```bash
# from the project root
node scripts/serve.mjs
# open http://127.0.0.1:4173
```

Or use any static server. The site also opens directly from `index.html`, because the content model is a classic script rather than a fetched JSON file.

### Test

```bash
node scripts/test.mjs
```

24 static checks cover content integrity, links, accessibility scaffolding, token contrast, privacy and deployment readiness. Full results are recorded in [TEST-RESULTS.md](TEST-RESULTS.md).

### Browser smoke test (optional)

With the preview server running in one terminal:

```bash
node scripts/serve.mjs
# in a second terminal
node scripts/browser-test.mjs
```

This drives headless Chrome over the DevTools Protocol at six viewports, checks keyboard navigation, dialogs, tabs, the judgment exercise, print styles and console errors, and refreshes the screenshots in `docs/screenshots/`. Set `CHROME_PATH` if Chrome is installed elsewhere. The browser test needs Node 22+ (for the global WebSocket client) and Chrome; the static suite and build run on Node 18+.

### Build

```bash
node scripts/build.mjs
```

This validates required files and external-dependency rules, then writes a deployable `dist/` containing only `index.html`, `.nojekyll` and `assets/`. The build is intentionally transparent — no minification or hashing — so the submission can be audited.

### Optional npm shortcuts

`npm run preview`, `npm test`, `npm run build` map to the same commands. They are conveniences only; npm is not required.

---

## Deploy to GitHub Pages

### Option A — GitHub Actions (recommended)

1. Create a repository (for example `2026-data-to-impact`) and push this project to the `main` branch.
2. In **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to `main`, or run the **Deploy to GitHub Pages** workflow manually from the Actions tab.
4. The workflow runs the test suite, builds `dist/`, uploads it and deploys. The public URL appears in the workflow summary and in **Settings → Pages**.

The site uses relative asset paths, so it works at both `https://<user>.github.io/<repo>/` and a custom domain.

### Option B — Manual / `gh-pages` branch

```bash
node scripts/test.mjs
node scripts/build.mjs
# publish the contents of dist/ to the branch/folder configured in Settings → Pages
```

Do not edit files inside `dist/` by hand. The production build is included for submission completeness; rebuild it with `node scripts/build.mjs` after any source change. The CI workflow always rebuilds `dist/` before deploying.

### Deployment checklist

- [x] Test suite passes (`node scripts/test.mjs`).
- [x] Build succeeds (`node scripts/build.mjs`).
- [x] `dist/` contains `index.html`, `.nojekyll`, `assets/`.
- [x] Pages source is set to GitHub Actions.
- [x] Public URL added to the top of this README.
- [x] Automated content audit completed; author sign-off is the remaining step.
- [x] Automated desktop/mobile checks completed in Chrome; real-device spot-check remains recommended.
- [ ] Spot-check the live page on a desktop and a real phone.

---

## Keyboard controls

| Key | Action |
| --- | --- |
| `1` – `5` | Jump to chapter |
| `J` / `K` | Next / previous chapter |
| `T` | Back to the timeline |
| `M` | Open the contents menu |
| `?` | Open the shortcut guide |
| `Esc` | Close the open panel (native dialog behaviour) |

Shortcuts are ignored while typing or when a dialog is open. Tabs support arrow keys, `Home` and `End`; the thread map supports arrow keys as well.

---

## Accessibility notes

- Semantic landmarks: header, nav, main, sections, articles, footer.
- One `h1`; chapters use `h2`; artifact and evidence headings use `h3`/`h4`.
- Skip link to `#main`; visible `:focus-visible` styles on every interactive element.
- Native `<dialog>` for the menu and shortcut guide, with labelled titles and backdrop close.
- Timeline buttons expose `aria-pressed` and control the live preview region.
- Artifact tabs follow the WAI-ARIA tabs pattern with `role`, `aria-selected`, roving `tabindex` and arrow-key support.
- The judgment exercise uses native radio inputs; feedback is announced via a polite live region.
- `prefers-reduced-motion` disables reveals, orbit drift and smooth scrolling.
- Core text token pairs meet WCAG AA contrast (verified by the test suite).
- Touch targets are at least 44 × 44 px; no horizontal overflow.

Known limitation: the full narrative is rendered by JavaScript. A `<noscript>` block after the timeline lists the five chapters and their scope, but the complete chapters and interactions require JavaScript. This is acceptable for a JavaScript-driven narrative; content remains in a separate, auditable file.

---

## Performance & privacy

- One CSS file, two JS files, two SVG files (favicon and Raul) plus inline icon paths. No runtime framework, no polyfills, no icon library, no analytics.
- Google Fonts is the only external request; system fallbacks are declared. Remove the `<link>` in `index.html` to go fully self-contained.
- No cookies, `localStorage`, session storage or third-party scripts.
- The only illustration is an original SVG; its source is in `assets/img/raul.svg`.

---

## Browser support

Modern evergreen browsers: Chrome/Edge 111+, Firefox 113+, Safari 16.4+. The main advanced features are native `<dialog>`, CSS custom properties, `clamp()`, `:focus-visible` and `IntersectionObserver`. Older browsers receive a readable but less animated page. A print stylesheet is included.

---

## Data integrity

This project does not fabricate achievements, metrics or dates. The author's brief supplies the five domains and named topics. Specific dates, volumes, findings, deployment status and outcomes are marked **Pending validation** in every evidence ledger and in the timeline note. The case-management interface and judgment exercise are labelled as conceptual/illustrative. No institutional names, confidential records or real case data appear.

If you add content, update the status and note in `content.js` and record the source in `CONTENT-VALIDATION.md`.

---

## Credits

- **Author:** Eric Shynnier
- **Challenge:** Handshake Learn Challenge
- **Design & build:** original implementation, no template
- **Artwork:** original SVG illustration and vector system
- **Typefaces:** Instrument Serif, Inter and IBM Plex Mono via Google Fonts (SIL Open Font License)
- **Icons:** hand-authored inline SVG paths, no icon library

© 2026 Eric Shynnier. Submitted for the Handshake Learn Challenge. No institutional affiliation is implied.
