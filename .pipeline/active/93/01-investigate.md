# Investigate: #93 calendar component

Date: 2026-12-19. Branch: pipeline/93-calendar-component.

## Data layer (#92, on master) - verified

- `assets/lists/negruta-events.json`: `{version:1, categories[5], events[11],
  surprisePool[12]}`. Categories carry `{id,label,emoji,color}` hex colors
  (long-nap #5b4a9e, siesta #4a7fb5, snack-break #d98e32, alpaca-meeting
  #3f9e7d, surprise #c2517f). Events use all six recurrence types; `bands`
  is `[start,endExclusive]` over 4 six-hour bands (end may be 4), omitted =
  all-day. surprisePool entries are `{title,category}`.
- `assets/lists/negruta-important-days.json`: `{version:1, days[26]}`, each
  `{id,title,emoji,recurrence}`; mixes yearly fixed dates, nth-weekday
  floating (Mother's/Father's Day, Thanksgiving), and one `once` (2011-10-27).

## Existing patterns to reuse

- **JS module style**: plain `<script src>` (no type=module), global
  functions, DOMContentLoaded init, `fetch` of `assets/lists/*.json` with
  try/catch + console.error (see js/cat-jokes.js, js/carousel.js). ESLint
  treats all js as ES modules with browser globals; `no-unused-vars` is a
  warning, `no-undef` an error - avoid globals collisions.
- **Carousel**: js/carousel.js is a translateX slide carousel over a fixed
  slide set - NOT suitable for infinite month navigation (it can't grow).
  The epic spec already answers the design question: lazy per-month
  generation keyed `YYYY-MM`, deterministic seeded PRNG so months are
  consistent even without storage.
- **CSS**: CSS custom properties `--bg/--card-bg/--text/--text-secondary/
  --accent` with a `[data-theme="light"]` override; responsive breakpoints
  at 768px used throughout; prettier formats CSS/HTML/JS.
- **Pre-commit hook** regenerates only the three inventory lists
  (meow-sounds, playlist, negruta-images); negruta-events.json and
  negruta-important-days.json are hand-authored and untouched by it.

## Impact surface

- New file: `js/calendar.js` (all component logic + rendering).
- `style.css`: calendar styles + 12 month themes + mobile media query.
- `index.html`: `<script src="js/calendar.js">` + a provisional calendar
  section (final placement/mobile treatment is #94; per epic, it will end
  up after the Christmas Special section).

## Constraints / edge cases

- `once` recurrence must match only its exact year (2011 birth from the
  Void) - evaluator must compare year, not just month/day.
- Monthly clamp: `monthly day` > month length must clamp (e.g. day 31 in
  February) - same helper used for nth-weekday from-end counting.
- Infinite navigation: no bounds on years; cache must stay bounded in
  localStorage (issues #13/#24 established unbounded growth as a bug class)
  - LRU cap on stored months.
- Mobile: component must not assume desktop (full treatment is #94); use
  fluid sizing + horizontal scroll fallback for the grid on narrow screens.
- LF line endings; spaces for indentation (AGENTS 1.1/1.4).