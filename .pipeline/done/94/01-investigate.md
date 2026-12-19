# Investigate: #94 Calendar page integration + mobile

## Current state (what already exists on master)

- `index.html` lines 73-147: the `#negruta-calendar` section already exists,
  positioned **immediately after** the `#christmas-videos` section (the
  "🎄 Christmas Special 🎄" carousel) — spec requirement 1 is already
  satisfied placement-wise.
- `index.html` line 483: `js/calendar.js` is already loaded.
- `js/calendar.js` (#93): self-contained component, mounts on any
  `[data-negruta-calendar]` element. Builds nav (Prev/label/Next/Today) +
  month grid + legend. Month data is deterministic per "YYYY-MM", cached in
  memory + bounded localStorage. Data files
  (`assets/lists/negruta-events.json`, `negruta-important-days.json`) exist.
- `style.css` (~lines 1667-1941): full desktop styling plus a basic mobile
  layer already added by #93:
  - `@media (max-width: 768px)`: slimmer cells (min-height 3.4rem), smaller
    fonts, tighter grid padding.
  - `@media (max-width: 480px)`: `.cal-mount { overflow-x: auto }` with
    `.cal-grid { min-width: 340px }` horizontal-scroll fallback.

## Gaps remaining for #94 (spec requirement 3: "must work on mobile")

1. **No touch-friendly month navigation.** Only click/tap on the Prev/Next
   buttons exists; the spec asks for swipe (or tap) support. Nav buttons are
   also below the 44px touch-target guideline on mobile.
2. **Swipe-vs-scroll gesture conflict.** A naive horizontal-swipe handler on
   the grid would fight the ≤480px `overflow-x: auto` fallback (native
   horizontal scroll would steal or double-trigger gestures). Needs a guard.
3. Responsive layout itself is mostly done by #93; needs verification, not
   rebuild.

## Affected files

- `js/calendar.js` — add touch swipe handling in `negrutaCalInitCalendar`.
- `style.css` — touch-target sizing for nav buttons; anti text-selection on
  the grid during swipes; possible tweak to the 480px fallback.

## Compatibility notes

- Touch events: use passive listeners; no need for Pointer Events (site is a
  static page targeting evergreen browsers, consistent with #18's touch
  support approach).
- No page scroll breakage: require horizontal dominance of the swipe
  (|dx| > threshold AND |dx| > 2·|dy|) so vertical scrolling stays native.