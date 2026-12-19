# Investigate: #95 Countdown to next important Negruta day

## Current state (what already exists on master)

- `assets/lists/negruta-important-days.json` (#92, on master): 26 days,
  `{version, days[]}`, each day `{id, title, emoji, recurrence}`. Recurrence
  types actually present in the file: `yearly` (fixed month/day),
  `nth-weekday` (weekday 1-7, positive n, optional month filter - used for
  Mother's/Father's Day, Thanksgiving), and one `once` (Negruta's 2011 birth
  from the Void, year 2011 - must be skipped by the countdown per spec).
- `js/calendar.js` (#93): self-contained calendar component with
  `negrutaCalMatchesDay()` (date-match evaluator for all six recurrence
  types) and shared data loading for both JSON lists. Its pattern: mount on
  any `[data-*]` container, build DOM from JS, no framework.
- `index.html` lines 143-147: `#negruta-calendar` section with
  `<h3>` + `<div data-negruta-calendar>` mount; `js/calendar.js` loaded at
  line 483 with the other page scripts.
- `style.css` lines ~1667-1958: calendar styling using theme vars
  (`--card-bg`, `--accent`, `--text`, `--transition-speed`), plus mobile
  layers at 768px / pointer:coarse / 480px breakpoints.

## What the countdown needs

1. **Next-occurrence computation per recurrence type.** `negrutaCalMatchesDay`
   answers "does this recurrence hit date X?" - the countdown needs the
   inverse: "what is the earliest date >= today this recurrence hits?".
   Derivations per type:
   - `yearly`: this year if the date is still ahead (or today), else next year.
   - `nth-weekday` with month filter: scan candidate days of that month.
   - `nth-weekday` without month filter: scan forward month by month.
   - `once`: skip entirely when the year is in the past (spec requirement);
     only count down if the year is still upcoming.
   - `daily`/`weekly`/`monthly`: not present in the current data file, but
     handled generically so the countdown survives future data additions
     (the schema from #92 defines all six types).
2. **Year rollover**: naturally handled - "earliest occurrence >= today"
   wraps yearly recurrences into next year automatically. On Dec 31 (the last
   data day) the next day is New Year's Day (Jan 1), etc.
3. **Same-day semantics**: a day whose occurrence is *today* counts as the
   target and shows a celebratory "it's today" state rather than "0 days".
4. **Live updating**: tick once per minute (`setInterval`) is enough for a
   day-granularity countdown; no per-second churn.

## Affected files

- `js/countdown.js` (new): data fetch, next-occurrence math, banner render.
- `index.html`: add `<div data-negruta-countdown>` mount inside the
  `#negruta-calendar` section (between `<h3>` and the calendar mount) +
  `<script src="js/countdown.js">` alongside calendar.js.
- `style.css`: `.cal-countdown*` styles + mobile layer, reusing the
  existing calendar theme vars.

## Display position decision (spec left this to investigate/plan)

Chosen: **inside the existing calendar section, above the month grid.**
Rationale: the page already carries many persistent widgets (floating cats,
side panel, night scrollbar, mini player); a separate floating widget risks
overlap/clutter and more z-index/positioning work. In-section placement is
lightweight, automatically responsive (block layout), and contextually
correct - the countdown labels the calendar it sits on. The banner uses the
same `--accent` gold theming as `.cal-nav-btn` so it reads as part of the
calendar card.

## Compatibility notes

- Plain ES2017+ (const/arrow/template literals/Map), same as calendar.js -
  no new browser requirements. `Date` arithmetic only; no Intl needed.
- Fetch failure must be non-fatal (banner simply stays empty, like
  calendar.js logs and degrades).
- Mobile: banner is text flow inside the section; flex-wrap keeps it tidy on
  narrow screens; no new breakpoints beyond a font-size trim at 480px.
- `prefers-reduced-motion`: no animation beyond a CSS transition already
  governed by the global reduced-motion block.