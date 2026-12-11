# Changelog

All notable changes to this project are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versioning is semantic.

## [1.0.0] — 2026-12-11

### Added

- Five-chapter editorial year-in-review: Research, Innovation, Artificial Intelligence, Quality Assurance, Beyond Work.
- Data-driven content model (`assets/js/content.js`) with separate presentation logic.
- Interactive timeline with live previews, scroll-linked progress and keyboard support.
- Thread map connecting the five movements through an "Impact" centre.
- Accessible Digital Case Management walkthrough with three tabbed steps and synthetic record `DEMO-0000`.
- Human-judgment exercise on AI evaluation with native radio controls and live feedback.
- Beyond-work gallery with original Raul SVG illustration.
- Contents and keyboard-shortcut dialogs using native `<dialog>`.
- Keyboard shortcuts: `1–5`, `J/K`, `T`, `M`, `?`.
- Scroll progress rail, active-chapter navigation, reveal animations and reduced-motion handling.
- Print stylesheet for PDF export.
- Data-integrity statement and per-chapter evidence ledgers with documented/pending statuses.
- Zero-dependency preview, build and test scripts.
- GitHub Pages deployment workflow, README, integrity checklist and test report.
- `.nojekyll` and relative asset paths for project-site hosting.

### Notes

- Published to GitHub Pages on 11 December 2026: https://ericshy-beep.github.io/2026-data-to-impact/
- Source repository: https://github.com/ericshy-beep/2026-data-to-impact
- Specific dates, volumes, findings and outcomes remain **pending validation**; no achievement, metric or date about the author's work has been estimated or invented. The labelled judgment exercise contains a fictional citation for teaching purposes.
- No institutional data, confidential records, analytics or trackers are included.

### Fixed after independent review

- Scroll-progress rail was zero-width; it now renders and scales with page progress.
- Desktop timeline rail now starts and ends exactly at the first and last chapter markers.
- Copy-link label reset timer no longer races on repeated clicks.
- Reduced-motion browser check now clears the test's inline scroll style and verifies computed transition/animation durations.
- Unused UI strings were removed from the content model; author, challenge, deadline, language, version, title and description now render from metadata.
