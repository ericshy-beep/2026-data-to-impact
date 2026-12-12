# Test results

**Project:** 2026: From Data to Impact
**Branch:** main
**Run date:** 12 December 2026
**Verdict:** static and browser suites pass.

## Environment

| Item | Value |
| --- | --- |
| OS | Windows (win32) |
| Node.js | v26.13.1 |
| Browser | Google Chrome 158.0.8127.109, headless over DevTools Protocol |
| Preview server | `node scripts/serve.mjs` on `http://127.0.0.1:4173/` |
| Git | 2.56.1.windows.2 at `C:\Program Files\Git\cmd` |
| Publication | Published at https://ericshy-beep.github.io/2026-data-to-impact/ on 12 December 2026 |

## Static suite

Command:

```bash
node scripts/test.mjs
```

Result: **27 passed, 0 failed.**

Covered:

- Content model loads and is frozen.
- Metadata uses the review title, author, challenge, deadline, locale and version.
- Exactly six moments in the editorial order, with titles, months, periods and the author's contribution paragraphs.
- Month references match the supplied milestones. No day-level dates are invented.
- Public Safety carries CRISP/UFMG, the juvenile justice component, the statewide assessment in Minas Gerais, the structured dataset, the planning and oversight role and the collective/individual distinction.
- The former external platform name and generic ministry reference are absent.
- The judgment intro does not reveal the fictional citation. Correct and incorrect feedback do.
- The case walkthrough, judgment exercise and Raul artwork are labelled.
- Five thematic chapters, with Beyond Work as the epilogue.
- Five thread nodes connect to valid themes.
- Public copy and versioned documentation contain no editorial em dash or en dash.
- No placeholder or error text.
- JavaScript parses.
- HTML has one h1, landmarks, skip link, language and viewport metadata.
- Static ids are unique and anchors resolve.
- Local assets exist and external resources are fonts only.
- Dialogs are labelled and buttons are typed.
- CSS includes focus, reduced motion, print, hidden, touch target, scroll and no-overflow safeguards.
- Six-column timeline and full-height moment rules are present.
- Seven dark-theme token pairs meet WCAG AA contrast.
- No trackers, storage or third-party scripts.
- No language control is exposed without a complete reviewed translation.
- Content is separated from presentation and legacy evidence badges are removed.
- Delivery files and the review report exist.
- GitHub Pages workflow is present and correct.

## Browser suite

Command, with the preview server running:

```bash
node scripts/browser-test.mjs
```

Result: **42 passed, 0 failed**, with zero site console errors.

Covered:

- Six moments, six timeline stops, four thematic chapters and one Beyond epilogue.
- Five thread nodes and six header links.
- Legacy evidence badges absent.
- One h1, one main, no duplicate ids.
- English document language and no language control.
- All visible buttons named, images with alt text, ARIA references resolve, heading levels do not skip, radios labelled.
- Every moment has full-screen visual space on desktop.
- No horizontal overflow at 1440, 1280, 1024, 900, 768, 390 and 320 px.
- Opening orbit animation runs with normal motion.
- Reduced motion sets scroll behavior to auto and reduces transition and orbit duration.
- Timeline preview updates to the Public Safety moment.
- Judgment intro withholds the fictional citation; both feedback paths disclose it.
- Correct and incorrect judgment outcomes, reset and hidden states.
- Prototype tabs switch panels.
- Thread map updates the theme detail.
- Key 3 focuses the Public Safety moment.
- Scroll position updates the Moments navigation and timeline fill.
- M opens grouped contents with six moment links.
- Question mark opens the keyboard guide.
- Mobile menu and single-column timeline at 390 px.
- Print mode keeps six moments, four themes and the epilogue.
- Direct deep link to the Public Safety moment lands correctly.

## Screenshots

| File | View |
| --- | --- |
| `docs/screenshots/desktop-hero.jpg` | 1440 px opening |
| `docs/screenshots/desktop-hero-reduced.jpg` | Opening with reduced motion |
| `docs/screenshots/desktop-timeline.jpg` | Six-moment timeline |
| `docs/screenshots/desktop-moment-llms.jpg` | Moment 01 |
| `docs/screenshots/desktop-moment-public-safety.jpg` | Moment 03 |
| `docs/screenshots/desktop-public-safety-feature.jpg` | CRISP/UFMG highlight |
| `docs/screenshots/desktop-moment-prototype.jpg` | Moment 04 |
| `docs/screenshots/desktop-prototype-artifact.jpg` | Digital Case Management walkthrough |
| `docs/screenshots/desktop-moment-frank.jpg` | Moment 06 |
| `docs/screenshots/desktop-frank-feature.jpg` | Frank build artifact |
| `docs/screenshots/desktop-themes.jpg` | Thematic chapters |
| `docs/screenshots/desktop-epilogue.jpg` | Beyond Work epilogue |
| `docs/screenshots/desktop-epilogue-gallery.jpg` | Raul and off-clock gallery |
| `docs/screenshots/desktop-closing.jpg` | Review note |
| `docs/screenshots/mobile-hero.jpg` | 390 px opening |
| `docs/screenshots/mobile-timeline.jpg` | 390 px timeline |
| `docs/screenshots/mobile-moment.jpg` | 390 px Public Safety moment |
| `docs/screenshots/mobile-menu.jpg` | 390 px grouped contents |

## Production build

```bash
node scripts/build.mjs
```

The build produces `dist/` with `index.html`, `.nojekyll` and `assets/`. Review notes and screenshots are not included in `dist/`.

## Known limitations

- Published at https://ericshy-beep.github.io/2026-data-to-impact/ on 12 December 2026. Version 1.0 and the repository history still contain the former external platform name; version 1.1 removes it from the live page.
- The Portuguese translation is not complete or reviewed. The language control is intentionally hidden.
- The full narrative requires JavaScript. The noscript block lists the six moments and five themes.
- Automated browser checks were run in Chrome only.
- Google Fonts is an external request. System fallbacks remain readable.
- The Raul illustration is a stylised line portrait, not a photograph.
- Open items requiring author confirmation are listed in `REVIEW-NOTES.md`.
