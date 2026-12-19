# Build: #94 Calendar page integration + mobile

## js/calendar.js

Added touch swipe handling in `negrutaCalInitCalendar` (after the button
handlers):

- Passive `touchstart` on the grid records the start coordinates.
- Passive `touchend` computes `dx`/`dy` and shifts the month only when
  `|dx| >= 50` **and** `|dx| > 2·|dy|` (dominant horizontal swipe; vertical
  page scrolling never triggers it). Left swipe → next month, right swipe →
  previous month.
- Gesture guard: if the mount (`.cal-mount` = the container) can scroll
  horizontally (`scrollWidth > clientWidth + 4`, the ≤480px fallback), the
  swipe is ignored so native scrolling wins and the gestures never conflict;
  Prev/Next buttons remain for tap navigation there.

## style.css

- `@media (max-width: 768px)`: `.cal-nav-btn` gets `min-height/min-width:
  44px` + slightly wider padding (touch-target guideline).
- New `@media (pointer: coarse)` block: `user-select: none` (+ webkit prefix)
  on `.cal-grid` so swiping doesn't select day numbers/badges.

## No changes needed

- `index.html`: the section was already placed immediately after the
  Christmas Special carousel section (`#christmas-videos`) and
  `js/calendar.js` was already loaded — spec requirements 1 and 2 were
  satisfied on master; verified during investigation.

Commits: see branch `pipeline/94-calendar-page-integration`.