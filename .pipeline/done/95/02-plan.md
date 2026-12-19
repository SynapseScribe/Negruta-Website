# Plan: #95 Countdown to next important Negruta day

Single issue - one coherent, individually-verifiable feature; no sub-issues
needed (per pipeline rule 4.7).

## js/countdown.js (new)

Follows the calendar.js component pattern (self-contained, mounts into any
`[data-negruta-countdown]` element, DOMContentLoaded bootstrap):

- `negrutaCountdownNextOccurrence(recurrence, now)`:
  - `daily` -> today; `weekly` -> next matching ISO weekday (>= today);
  - `monthly` -> next date with clamped day (day 31 must hit February);
  - `yearly` -> this year if >= today, else next year;
  - `nth-weekday` -> scan candidate days of the month (filtered or, when
    `month` is absent, forward month by month) for the nth ISO weekday;
  - `once` -> only when the year is in the future (past once-days can never
    be "next"; spec requirement - this drops `negrutas-birthday-2011`);
  - unknown types -> null (skipped defensively).
  - All comparisons use local midnight, so "today" counts as upcoming.
- `negrutaCountdownInit(container)`: fetch
  `assets/lists/negruta-important-days.json` (catch -> console.error +
  silent empty banner, mirroring calendar.js), pick the day with the earliest
  occurrence date (ties broken by list order), render:
  - normal: `⏳ Next up: {emoji} {title} - {n} days to go ({date})`
  - today: `🎉 It's {emoji} {title} today!`
  - no data / no upcoming: banner hidden.
- Ticks once per minute; also updates the "days to go" number at midnight
  rollover without a page reload.

## index.html

- Inside `<section class="negruta-calendar" id="negruta-calendar">`:
  `<div class="cal-countdown" data-negruta-countdown hidden></div>` between
  the `<h3>` and the calendar mount. `hidden` keeps it out of the layout
  until JS fills it (and out of the a11y tree when empty).
- `<script src="js/countdown.js"></script>` right after `js/calendar.js`.

## style.css

- `.cal-countdown`: centered pill banner, `--accent` border like
  `.cal-nav-btn`, placed above the grid; `.cal-countdown-today` variant
  (accent-tinted background) for the celebratory state.
- `@media (max-width: 480px)`: font-size trim, matching the existing
  calendar mobile layer. No new breakpoints.

## Visual impact

- Desktop: gold-bordered pill between the section title and the month nav.
- Mobile: wraps naturally (flex-wrap), smaller font at <=480px; no layout
  shift risk since it sits in normal document flow.

## Verification plan

- `npm run lint`, `npx prettier --check`, `node --check js/countdown.js`.
- LF line endings check; `git status --verbose`.
- Logic check: unit-style evaluation of the next-occurrence math in Node for
  a few "today" values (e.g. 2026-12-20 -> New Year's Eve Dec 31 2026;
  2026-12-31 -> New Year's Day Jan 1 2027; nth-weekday correctness for
  Thanksgiving/Mother's Day).
- Playwright UI check only if asked (AGENTS 2.3).