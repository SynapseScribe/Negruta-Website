# Plan: #94 Calendar page integration + mobile

Scope is deliberately small: #93 already placed the section after the
Christmas Special and shipped a basic responsive layer; #94 adds the
touch/mobile interaction layer on top.

## Changes

### 1. `js/calendar.js` — swipe-to-change-month (touch)

In `negrutaCalInitCalendar`, attach touch listeners to the grid:

- `touchstart` (passive): record `touch.clientX/Y`.
- `touchend` (passive): compute `dx`, `dy`. Trigger month change when
  `|dx| >= 50` **and** `|dx| > 2 * |dy|` (horizontal dominance, so vertical
  page scrolling never triggers it). `dx < 0` → next month, `dx > 0` →
  previous month.
- **Scroll-conflict guard:** before shifting, check whether the scrollable
  ancestor (`.cal-mount`, `overflow-x: auto` at ≤480px) can actually scroll
  horizontally (`scrollWidth > clientWidth + 4`). If it can, ignore the
  gesture and let native horizontal scrolling take over — the two gestures
  never fight, and Prev/Next buttons remain for tap navigation there.
- Re-render only if month actually changed and data is loaded (same guard as
  the button handlers).

### 2. `style.css` — touch ergonomics

- `@media (max-width: 768px)`: `.cal-nav-btn { min-height: 44px;
  min-width: 44px; }` (Apple/Android touch-target guideline).
- `user-select: none` + `-webkit-user-select: none` on `.cal-grid` inside a
  `(pointer: coarse)` media query so long swipes don't select text/badges.
- Keep the existing ≤480px horizontal-scroll fallback as-is (it stays the
  legibility escape hatch on very narrow screens; the JS guard handles the
  gesture conflict).

## Visual impact

- None on desktop (touch events + coarse-pointer rules only fire on touch
  devices / narrow viewports).
- Mobile: 44px nav buttons, swipeable month grid where it fits.

## Mobile/desktop considerations

- Desktop unchanged; no hover styles touched.
- No HTML changes needed (section ordering already correct per investigate).

## Sub-issues

None — this is one small, individually verifiable change.