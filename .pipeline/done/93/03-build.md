# Build: #93 calendar component

Date: 2026-12-19. Branch: pipeline/93-calendar-component.

## Changes

- **`js/calendar.js`** (new, ~477 lines) - the complete component:
  - Seeded PRNG (xmur3-style string hash -> mulberry32) keyed by `YYYY-MM`;
    every month generates deterministically, identical on every visit.
  - Recurrence evaluator for all six types: `daily`, `weekly` (ISO weekday),
    `monthly` (clamped to month length), `yearly`, `nth-weekday` (positive n
    from month start, negative n from month end, optional `month`), and
    `once` (exact year+month+day only - Negruta's 2011 birth from the Void
    matches only in 2011).
  - Lazy per-month generation cached in an in-memory Map and persisted to
    localStorage under one bounded LRU key (cap 24 months - applies the
    #13/#24 "no unbounded growth" lesson).
  - 2-4 seeded surprise events per month drawn from #92's surprisePool,
    with seeded day + optional 6-hour band ranges.
  - Rendering: Mon-first header (weekend columns marked in gold), prev/next
    month buttons with truly infinite navigation (year rolls over both ways),
    "Today" jump button, month label with `aria-live`, day cells showing the
    day number, emoji badges for all-day events + important days +
    all-day surprises, and 4 stacked 6-hour band strips tinted by category
    color (multi-category bands render as a two-tone split gradient;
    banded surprises get a dashed overlay; tooltips list titles), today
    cell gets an accent ring, category legend under the grid.
  - Month themes: root grid gets `cal-theme-<1..12>` per displayed month.
  - Auto-mounts on every `[data-negruta-calendar]` element; multiple
    calendars can coexist (state per container). Fetch failures degrade
    gracefully with a console error + in-grid message.
- **`style.css`** - appended "Negruta's Very Important Calendar" block:
  section card matching the existing section style (card-bg, gold border,
  15px radius), nav buttons, grid, weekend tinting, today ring, band
  strips, legend, 12 seasonal month gradients (Dec = green/red Christmas),
  plus mobile media queries (768px slimming; 480px horizontal-scroll
  fallback so bands stay legible - full treatment remains #94).
- **`index.html`** - provisional `<section class="negruta-calendar">`
  mount point placed right after the Christmas Special section (the epic's
  intended final spot; #94 finalizes placement/mobile) + the
  `<script src="js/calendar.js">` tag.

## Follow-up (user feedback on the PR)

- Important days now render their **human-readable titles as visible text**
  in the day cell (emoji + title, small gold rows under the day number,
  `overflow-wrap: anywhere` for long titles), instead of emoji-only badges
  behind a tooltip. Cells with important days get an accent border
  (`.cal-cell-important`). Mobile font slimmer (0.55rem under 768px).

## Notes

- No changes to generate-lists/pre-commit: both #92 JSON files are
  hand-authored and untouched by the inventory generator.