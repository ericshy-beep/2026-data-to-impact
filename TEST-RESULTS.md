# Test results

**Project:** 2026 — From Data to Impact
**Run date:** 11 December 2026
**Verdict:** Pass — 24/24 static checks and 44/44 browser checks.

## Environment

| Item | Value |
| --- | --- |
| OS | Windows (win32) |
| Node.js | v26.13.1 |
| Browser | Google Chrome 158.0.8127.109 (headless, DevTools Protocol) |
| Preview server | `node scripts/serve.mjs` on `http://127.0.0.1:4173/` |
| Git | 2.56.1.windows.2 at `C:\Program Files\Git\cmd` (absolute path works; this process's inherited PATH is stale) |
| GitHub CLI | Not installed system-wide; the deployment used a temporary repository-scoped SSH deploy key |
| Public URL | https://ericshy-beep.github.io/2026-data-to-impact/ |
| Repository | https://github.com/ericshy-beep/2026-data-to-impact |
| Build | `node scripts/build.mjs` — 7 files, 140.1 KB uncompressed |

### Environment verification — 11 December 2026

- Git 2.56.1.windows.2 is installed at `C:\Program Files\Git\cmd`; `git --version` succeeds via the absolute path.
- A temporary `git init` → `git add` → `git commit` smoke test succeeded (commit `a57e467`).
- Global configuration includes user identity, `init.defaultbranch`, `core.longpaths`, `core.autocrlf`, `credential.helper=manager`, `fetch.prune` and `push.autosetupremote`.
- The machine PATH contains `C:\Program Files\Git\cmd`, but the running OpenCode service started at 18:33:45, before Git's installer created `git.exe` at 18:42:50. Its child shells therefore inherit a PATH without Git. Rebuilding PATH from the machine/user registry values makes `git` resolve.
- The project is initialized as a local Git repository on `main`, pushed to the public `origin`, and published through GitHub Actions. A temporary repository-scoped SSH deploy key was used for the push; it is removed after the final documentation commit.

## Static suite

Command:

```bash
node scripts/test.mjs
```

Result: **24 passed, 0 failed.**

Covered:

- Content model loads, is frozen, and contains five chapters in the required order.
- Required metadata (author, challenge, deadline, language, audit date, version).
- Every chapter has a deck, at least two narrative paragraphs, three focus areas, three evidence items and a quote.
- Evidence statuses are limited to `documented` / `pending`; evidence claims contain no unverified numbers.
- No percentages or unsupported achievement language in chapter prose.
- Illustrative artifacts are explicitly labelled; the case record is synthetic (`DEMO-0000`).
- Thread nodes and artifact references resolve to real chapters.
- Raul is present as the featured Beyond Work item; artwork is labelled illustrative.
- No placeholder/error text.
- JavaScript parses; HTML has one `h1`, landmarks, skip link, language and viewport metadata.
- Static IDs are unique; all static anchors and local assets resolve.
- Dialogs are labelled; all static buttons are typed; artwork has title/description.
- External resources are limited to Google Fonts.
- CSS includes `:focus-visible`, reduced-motion, print, `[hidden]`, touch-target and overflow safeguards.
- Seven dark-theme text/background token pairs meet WCAG AA (≥ 4.5:1).
- ARIA tab/pressed/live/current semantics and arrow-key handling are present.
- No trackers, storage, cookies or third-party scripts.
- Content and presentation are separated.
- Delivery files and the GitHub Pages workflow exist; workflow deploys `dist/`.

## Browser suite

Command (server running):

```bash
node scripts/browser-test.mjs
```

Result: **44 passed, 0 failed**, with **0 console errors / uncaught exceptions**. The suite is reproducible with the command above and exits non-zero on failure.

Covered:

- Content renders: 5 chapters, 5 timeline stops, 5 thread nodes, 5 evidence ledgers.
- One `h1`, one `main`, no duplicate DOM IDs.
- Every visible button has an accessible name; the image loads with alt text; ARIA references resolve.
- Heading levels do not skip; radio inputs are labelled.
- No horizontal overflow at **1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 320×700**.
- Desktop navigation hides correctly at ≤ 1120 px.
- Timeline selection updates the preview and keeps one `aria-pressed` state.
- Prototype tabs switch panels and keep the active tab in the tab order.
- Judgment exercise: correct feedback, visual marking, reset, and correct `hidden` display states.
- Thread map selection updates the detail panel and chapter link.
- Reduced motion switches scrolling to `auto` and reduces transition/animation duration to ~1e-06s.
- `3` focuses the third chapter; scroll position updates the active nav link, timeline fill and the top progress rail.
- `M` opens contents; `Escape` closes it; `?` opens the shortcut guide.
- Menu links close the dialog and move focus to the destination (landing 96 px below the viewport top).
- Mobile menu opens; mobile layout has no overflow.
- Print mode hides navigation, keeps all five chapters and switches to a white background.
- Direct deep link `?deep-link=1#ai` lands on chapter 03 after fonts and layout settle.
- Menu, timeline, chapters, cards, evidence and artwork screenshots captured.

## Screenshots

| File | View |
| --- | --- |
| `docs/screenshots/desktop-hero.jpg` | 1440 px hero |
| `docs/screenshots/desktop-timeline.jpg` | Interactive timeline |
| `docs/screenshots/desktop-research.jpg` | Chapter 01 |
| `docs/screenshots/desktop-prototype.jpg` | Case-management artifact |
| `docs/screenshots/desktop-judgment.jpg` | Human-judgment exercise |
| `docs/screenshots/desktop-beyond.jpg` | Beyond Work / Raul |
| `docs/screenshots/desktop-thread.jpg` | Through-line heading |
| `docs/screenshots/desktop-thread-map.jpg` | Thread map |
| `docs/screenshots/desktop-closing.jpg` | Integrity statement |
| `docs/screenshots/mobile-hero.jpg` | 390 px hero |
| `docs/screenshots/mobile-timeline.jpg` | 390 px vertical timeline |
| `docs/screenshots/mobile-chapter.jpg` | 390 px chapter |
| `docs/screenshots/mobile-menu.jpg` | 390 px contents sheet |

## Production build

```bash
node scripts/build.mjs
```

Output:

```text
dist/
  .nojekyll
  index.html
  assets/
    css/styles.css
    img/favicon.svg
    img/raul.svg
    js/app.js
    js/content.js
```

All asset paths are relative, so the build works at a repository subpath or a custom domain.

## Deployment verification

- Repository: `https://github.com/ericshy-beep/2026-data-to-impact` (public).
- Pages source: **GitHub Actions**.
- Workflow runs completed successfully (build and deploy jobs); the live site is served over HTTPS.
- Live site: `https://ericshy-beep.github.io/2026-data-to-impact/` (HTTP 200).
- Live smoke check: correct title, content model ready, five chapters rendered, no horizontal overflow on desktop, and no site console errors (only browser-extension policy messages).
- Push used a temporary repository-scoped SSH deploy key with write access. The key and its local private key are removed after the final documentation commit.

## Known limitations

- The full narrative is rendered by JavaScript. A `<noscript>` block lists the five chapters and their scope; the complete chapters and interactions require JavaScript.
- Automated browser checks were run in Chrome only. Firefox and Safari were not available for automated testing; the implementation uses widely supported APIs with fallbacks.
- Google Fonts is an external request. If it is blocked, the system fallbacks (Georgia / system sans / monospace) remain readable.
- The Raul illustration is a stylised line portrait, labelled as illustrative, not a photograph.
- Specific dates, volumes, findings and outcomes remain marked **pending validation** by design; see `CONTENT-VALIDATION.md`.
