# Plan: #93 calendar component

Date: 2026-12-19. Single issue - the component is one cohesive unit
(grid renderer + recurrence evaluator + month cache + navigation); no
independent sub-verifiable split needed.

## Files

1. **`js/calendar.js`** (new) - the whole component:
   - **Seeded PRNG**: xmur3-style string hash -> mulberry32, keyed by the
     month string `YYYY-MM`. Deterministic: any month regenerates identically
     with or without storage.
   - **Recurrence evaluator** `negrutaRecurrenceMatchesDay(rec, date)`,
     all six types:
     - `daily` -> true.
     - `weekly` -> ISO weekday (1=Mon..7=Sun) match.
     - `monthly` -> `date.getDate() === min(rec.day, daysInMonth)`.
     - `yearly` -> month + day match (any year).
     - `nth-weekday` -> ISO weekday match AND occurrence index match
       (n>0 counts from month start, n<0 from month end); optional `month`.
     - `once` -> exact year+month+day (2011 birth only in 2011).
   - **Month generation** `negrutaGetMonth(key)`: builds day cells for the
     month (day number, ISO weekday, weekend flag, today flag, important-day
     badges from negruta-important-days.json, banded events from
     negruta-events.json) plus 2-4 seeded surprise events drawn from
     surprisePool (seeded day + bands). Cached in an in-memory Map; persisted
     to localStorage under one key with an LRU cap of 24 months (bounded per
     the #13/#24 lessons).
   - **Rendering**: header row Mon->Sun (weekend columns marked), prev/next
     month buttons (infinite, no bounds), "Today" jump button, month label.
     Grid of day cells (Mon-first offset), each cell: day number, important
     emoji badges, and 4 stacked 6-hour band strips (00-06/06-12/12-18/
     18-24) tinted with the category color; multiple categories in one band
     render as a two-tone split gradient; band tooltips list the event titles.
     Today cell gets an accent ring. Empty trailing/leading cells blanked.
   - **Month themes**: root gets class `cal-theme-<1..12>` per displayed
     month; CSS defines 12 seasonal gradients (December = Christmas palette).
   - **Auto-mount**: any `[data-negruta-calendar]` element on the page;
     multiple calendars coexist (state per container, like carousel.js).
   - Fetches both JSON lists via Promise.all with try/catch + console.error.
2. **`style.css`** - append a "Negruta calendar" block: grid layout using
   the existing CSS variables (works with dark/light theme toggle), 12
   `.cal-theme-*` gradients, weekend column tint, band strips, today ring,
   nav buttons; `@media (max-width: 768px)` slimming + horizontal scroll
   fallback for very narrow screens (full mobile treatment remains #94).
3. **`index.html`** - add `<script src="js/calendar.js"></script>` and a
   provisional `<section class="negruta-calendar" id="negruta-calendar">`
   mount point (final placement after the Christmas Special section is #94).

## Visual impact

- New section on the main page showing the current month grid with themed
  background, weekend-marked header, colored 6-hour bands, emoji important
  days, prev/next/Today controls. Dark and light theme aware.

## Verification plan

- `npm run lint`, `npm run format` (check no files get mangled, AGENTS 2.2),
  html-validate on index.html, node-based unit sanity check of the recurrence
  evaluator + PRNG determinism via a scratch script (not committed unless
  useful), served locally to confirm rendering (playwright only if asked,
  AGENTS 2.3).