# Verify: #93 calendar component

Date: 2026-12-19.

## Checks run

- **Lint**: `npm run lint` - clean (0 errors, 0 warnings after fixing two
  unused-catch-binding warnings with optional catch binding).
- **Prettier**: `npx prettier --check js/calendar.js index.html style.css` -
  all files pass; no markdown files touched, so no AGENTS 2.2 mangling risk.
- **HTML validation**: `npx html-validate index.html` reports 4 errors, all
  verified pre-existing on master (aria-hidden on role=none x2, dialog
  accessible name, audio autoplay). No new errors introduced by the calendar
  section.
- **Logic unit checks** (throwaway node harness, vm-sandboxed the script):
  - `once` recurrence matches only in its exact year (2011 birth).
  - `weekly` Wednesday alpaca meeting hits only Wednesdays.
  - `monthly` day-31 clamps into February (28/29 days).
  - `nth-weekday` positive (Thanksgiving = 4th Thu Nov 2026) and negative
    (last Sunday Dec 2026) both correct.
  - `yearly`/`daily` spot checks pass.
  - Month generation is deterministic (two generations byte-identical),
    surprise count stays in 2-4, leap February 2028 has 29 cells, and a
    year-3026 month generates fine (infinite navigation unbounded).
- **Line endings**: files are LF, UTF-8 (AGENTS 1.1); indentation spaces
  (AGENTS 1.4).
- **Git**: `git status --verbose` reviewed; only intended files changed
  (index.html, style.css, js/calendar.js, pipeline docs).

## Follow-up round (important-day titles)

- eslint clean, prettier clean, node logic harness still passes after the
  cell-builder change (generation logic untouched; rendering-only change).

## Pending (user-gated)

- Live browser/responsive check via playwright - AGENTS 2.3 says only when
  asked; awaiting user approval. Firefox engine only.