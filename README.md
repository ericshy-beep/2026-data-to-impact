# 2026: From Data to Impact

A review candidate for the **Handshake Learn Challenge** by **Eric Shynnier**.

- **Review branch:** `review/2026-retrospective`
- **Base:** `main` at `500e34c`
- **Status:** awaiting author approval. This candidate is not published.
- **Published version 1.0:** https://ericshy-beep.github.io/2026-data-to-impact/

The published site remains version 1.0 until the author approves this candidate. The review copy is in this branch and in `REVIEW-NOTES.md`.

## What changed in this review

The retrospective now has a chronological spine of **six moments** and a thematic navigation of **five chapters**. The visual identity, typography, graphite, gold and cyan palette, opening orbit animation, keyboard shortcuts, direct links, reduced-motion support, case walkthrough and Raul illustration are preserved.

The six moments:

1. Evaluating LLMs, from February, with technical reviews later in the year.
2. Designing Better Information Flows, July presentation.
3. Building an Evidence Base for Public Safety, throughout 2026, with a seminar in November.
4. From Records to a Working Prototype, in stages with integration tests in November.
5. Semantic Disguises and Cognitive Firewalls, throughout 2026 with a manuscript revision in December.
6. Building Frank, Then Building With Him, December.

The five thematic chapters are Research, Innovation, Artificial Intelligence, Quality Assurance and Beyond Work. Beyond Work is the epilogue, with Raul and the guitars.

## Preview

Screenshots of the candidate are in `docs/screenshots/`.

![Desktop hero](docs/screenshots/desktop-hero.jpg)

![Timeline with six moments](docs/screenshots/desktop-timeline.jpg)

![Public Safety moment](docs/screenshots/desktop-moment-public-safety.jpg)

![Digital Case Management walkthrough](docs/screenshots/desktop-prototype-artifact.jpg)

![Beyond Work epilogue](docs/screenshots/desktop-epilogue-gallery.jpg)

![Mobile hero](docs/screenshots/mobile-hero.jpg)

## What is inside

- Six full-height moment sections on desktop. They grow with content and collapse to natural reading height on smaller screens.
- A six-stop interactive timeline with month labels, previews and deep links.
- Five thematic chapters, with the Beyond Work epilogue and Raul gallery.
- Digital Case Management walkthrough with synthetic data.
- Human judgment exercise with the fictional citation disclosed only after a choice.
- Keyboard navigation: `1` to `6`, `J` and `K`, `T`, `M`, `?` and `Esc`.
- Reduced-motion support, print styles, focus states, skip link and 44 px plus touch targets.
- English is the primary version, confirmed by the author. Portuguese is pending a complete reviewed translation, so no language control is exposed.

## Stack

| Layer | Choice |
| --- | --- |
| Markup | HTML5, semantic landmarks, native dialogs |
| Styling | Modern CSS with custom properties, grid and `clamp()` |
| Behaviour | Vanilla JavaScript, no framework |
| Fonts | Instrument Serif, Inter and IBM Plex Mono via Google Fonts, with system fallbacks |
| Build | Node.js scripts only: `build.mjs`, `test.mjs`, `browser-test.mjs`, `serve.mjs` and `generate-review.mjs` |
| Hosting target | GitHub Pages, static and relative paths |

Runtime dependencies: none. Dev dependencies: none.

## Project structure

```text
2026-data-to-impact/
  index.html
  assets/
    css/styles.css
    js/content.js
    js/app.js
    img/favicon.svg
    img/raul.svg
  scripts/
    build.mjs
    test.mjs
    browser-test.mjs
    serve.mjs
    generate-review.mjs
  docs/screenshots/
  .github/workflows/deploy.yml
  .nojekyll
  .gitignore
  package.json
  README.md
  CHANGELOG.md
  TEST-RESULTS.md
  CONTENT-VALIDATION.md
  REVIEW-NOTES.md
  dist/
```

## Content and presentation

All moment copy, theme copy, artifacts, closing copy and metadata live in `window.YEAR_REVIEW` in `assets/js/content.js`. `app.js` renders and wires behaviour. `styles.css` owns presentation.

The content model records `locale: "en"`, `availableLocales: ["en"]` and `pendingLocales: ["pt"]`. All public copy is in the content model so a Portuguese locale can be added without rewriting the interface. The language control is intentionally absent because no complete translation has been reviewed.

The review report in `REVIEW-NOTES.md` contains the public copy for approval, the open date and attribution items, the discretion audit and the approval checklist.

## Local development

Requirements: Node.js 18 plus. No install step.

```bash
node scripts/serve.mjs
# open http://127.0.0.1:4173
```

The site also opens directly from `index.html` because the content model is a classic script rather than a fetched JSON file.

### Static tests

```bash
node scripts/test.mjs
```

### Browser tests

With the preview server running:

```bash
node scripts/browser-test.mjs
```

The browser suite drives headless Chrome at seven viewports, checks the six moments, five themes, keyboard paths, deep links, the judgment disclosure, print styles, normal and reduced motion, and regenerates screenshots. It requires Node 22 plus for the WebSocket client and Chrome. Set `CHROME_PATH` if Chrome is installed elsewhere.

### Review report

```bash
node scripts/generate-review.mjs
```

This regenerates `REVIEW-NOTES.md` from the content model.

### Build

```bash
node scripts/build.mjs
```

The build writes `dist/` with `index.html`, `.nojekyll` and `assets/`. It does not include review notes or screenshots.

## Deployment

The published version 1.0 remains live. This review branch is not deployed and no new public URL has been created.

After author approval:

1. Merge the approved branch into `main`.
2. The GitHub Actions workflow runs the static tests, builds `dist/` and deploys to GitHub Pages.
3. Confirm the public page opens without a login and replace the version 1.0 URL if the path changes.
4. Add the final URL to this README and to the submission.

The workflow is at `.github/workflows/deploy.yml`. Pages must use **GitHub Actions** as its source.

## Discretion and data integrity

- Dates use the month references supplied for this review. No day-level dates are invented.
- The external review platform, internal systems and queue names are withheld.
- CRISP/UFMG appears only in the authorized Public Safety highlight.
- The Digital Case Management walkthrough is conceptual and uses synthetic data.
- The judgment exercise is illustrative. Its citation is fictional and is disclosed after a choice.
- No costs, usage metrics, confidential records or real case data are published.
- The previous public version and repository history contain the former external platform name in the old QA chapter and evidence ledger. This candidate removes it. `REVIEW-NOTES.md` records the locations without repeating the identifier.

## Accessibility

- One `h1`, semantic landmarks, skip link and visible focus states.
- Native dialogs for contents and keyboard help.
- Timeline buttons expose `aria-pressed` and control the live preview.
- Artifact tabs follow the WAI ARIA tabs pattern.
- The judgment exercise uses native radio inputs and an announced result.
- The six moment sections are reachable by direct links and keyboard shortcuts.
- Print styles and reduced-motion styles are included.

## Browser support

Modern evergreen browsers. The main advanced features are native `<dialog>`, CSS custom properties, `clamp()`, `:focus-visible` and `IntersectionObserver`.

## Credits

- **Author:** Eric Shynnier
- **Challenge:** Handshake Learn Challenge
- **Design and build:** review candidate with Frank, the OpenCode development environment
- **Artwork:** original SVG illustration and vector system
- **Typefaces:** Instrument Serif, Inter and IBM Plex Mono via Google Fonts
- **Icons:** hand-authored inline SVG paths

© 2026 Eric Shynnier. Submitted to the Handshake Learn Challenge. No institutional affiliation is implied.
