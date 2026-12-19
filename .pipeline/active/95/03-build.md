# Build: #95 Countdown to next important Negruta day

## js/countdown.js (new, 209 lines pre-Prettier)

- `negrutaCountdownMatchesDay(rec, date)`: mirrors calendar.js's evaluator
  for all six recurrence types (kept in-file so the component stays
  self-contained, same approach as calendar.js duplicating date helpers).
- `negrutaCountdownNextOccurrence(rec, from)`: earliest date >= `from`
  (local midnight) per type:
  - `daily` -> today; `weekly` -> weekday offset mod 7;
  - `monthly` -> clamped day, rolls to next month if today is past it;
  - `yearly` -> this year if >= today else next year (year rollover);
  - `nth-weekday` -> scans candidate days of the (filtered) month, or
    forward up to 24 months when unfiltered; supports positive and negative
    `n`, same formulas as the calendar matcher;
  - `once` -> returns the date only when it is still >= today, so past
    one-offs (Negruta's 2011 birth from the Void) are skipped per spec;
  - unknown type -> null.
- `negrutaCountdownRender`: picks the day with the earliest occurrence
  (list order breaks ties), renders either the countdown pill or the
  celebratory "🎉 It's ... today!" state; hides the banner when there is no
  data or no upcoming day.
- `negrutaCountdownInit`: fetches the JSON (non-fatal catch, banner stays
  hidden), re-renders every 60s so day counts roll over at midnight without
  a reload. Bootstraps on DOMContentLoaded, mounts on
  `[data-negruta-countdown]` - same pattern as calendar.js.

## index.html

- `<div class="cal-countdown" data-negruta-countdown hidden></div>` inside
  `#negruta-calendar`, between the `<h3>` and the calendar mount. `hidden`
  keeps it out of layout/a11y tree until populated.
- `<script src="js/countdown.js"></script>` directly after calendar.js.

## style.css

- `.cal-countdown`: centered gold-bordered pill (`--accent` border,
  `rgba(212,175,55,.12)` fill - same palette as `.cal-nav-btn`),
  `border-radius: 999px`, margin below it to the nav.
- `.cal-countdown-today`: stronger tint + bold for the "it's today" state.
- `@media (max-width: 768px)`: font/padding trim for the banner. No new
  breakpoints; mobile works because the banner is plain document flow.