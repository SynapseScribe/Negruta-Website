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

## Out of scope

- Page placement/placeholder (#94), countdown (#95), event data authoring
  beyond consuming #92.
