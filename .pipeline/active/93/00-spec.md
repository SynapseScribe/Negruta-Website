# Spec: Calendar component - themed month grid, hour rows, month navigation

Reported by user (2026-12-19). Part of epic #91. Depends on #92 (event data).

## Goal

Design and build the calendar view logic (carousel-style, similar to the
existing Christmas carousel logic or equivalent).

## Requirements

- **Current date** must be visible/highlighted.
- **Each month has a themed background** (eg. December - Christmas themed).
- **Table header**: Monday -> Sunday, with the weekend marked for the whole
  week (:)).
- **Each day split into 4 rows of 6-hour blocks** (4\*6h rows); events such as
  long naps and siestas are marked with **different colors** per category.
- **Month navigation**: carousel logic or similar allows changing months -
  going back into the past and forward into the future, **ad infinitum**.
  Events are generated dynamically upon changing the month, but once generated
  they are remembered (cached) so going back and forth is consistent.
- **Jump to "today"** control.
- **Important days** (eg. Christmas) marked with emojis from #92's data.
- Works on mobile (full responsive treatment finalized in #94, but the
  component must not assume desktop layout).

## Design notes (to confirm during plan)

- Month grid: weeks as rows (Mon-first per user), days as cells; within each
  day cell, 4 stacked 6-hour bands (eg. 00-06, 06-12, 12-18, 18-24) colored
  by event category.
- Infinite scroll/navigation: lazy month generation keyed by `YYYY-MM`, cached
  (in-memory + localStorage) for consistency.
- Reuse carousel patterns from the Christmas video carousel if suitable,
  otherwise a simple prev/next month controller.
- Recurrence evaluator must support all six types from #92, including
  `once` (+`year`,`month`,`day`): a one-off historical date (Negruta's
  2011 birth from the Void) that must appear only in that exact year.

## Data contract (delivered by #92, on master)

Source of truth is the JSON files themselves; schema also documented in
`.pipeline/done/92/03-build.md`.

- `assets/lists/negruta-events.json` - `{version, categories[], events[],
  surprisePool[]}`:
  - `categories[]`: `{id, label, emoji, color}` - `color` is a hex string
    used to tint the day's 6-hour bands (long-nap, siesta, snack-break,
    alpaca-meeting, surprise).
  - `events[]`: `{id, title, category, recurrence, bands?}` - every event
    HAS a human-readable `title`; `bands` is optional.
  - `recurrence` types (six): `daily`; `weekly` (+`weekday`, ISO
    1=Mon..7=Sun); `monthly` (+`day`, clamp to month length); `yearly`
    (+`month`,`day`); `nth-weekday` (+`weekday`,`n` (negative = from end),
    optional `month`); `once` (+`year`,`month`,`day`) - matches only in that
    exact year (eg. Negruta's 2011 birth from the Void).
  - `bands`: `[startBand, endBandExclusive]` over 6-hour bands
    (0=00-06, 1=06-12, 2=12-18, 3=18-24; end may be 4); omitted = all-day.
  - `surprisePool[]`: `{title, category}` - flavour titles for the seeded
    per-month surprise generation (seeded PRNG keyed by `YYYY-MM` so months
    are deterministic and consistent when revisited).
- `assets/lists/negruta-important-days.json` - `{version, days[]}`:
  - `days[]`: `{id, title, emoji, recurrence}` - every important day HAS a
    human-readable `title` (eg. "Negruta's re-birthday returning from the
    Void", "Negruta's birthday - born from the Void") plus an `emoji`; the
    same six recurrence types apply. 26 days total, including `negrutas-day`
    (yearly Oct 27) and `negrutas-birthday-2011` (once, 2011-10-27).

## Out of scope

- Page placement/placeholder (#94), countdown (#95), event data authoring
  beyond consuming #92.
