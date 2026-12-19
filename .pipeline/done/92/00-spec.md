# Spec: Calendar events data - surprise events list + important days

Reported by user (2026-12-19). Part of epic #91.

## Goal

Create the data layer for Negruta's "very important" calendar:

1. **Events list** (goes into `assets/lists/`): amusing events such as
   ultra-long naps, siestas, snack breaks, meeting the alpacas, and other
   surprise events.
2. **Important days of the year** (eg. Christmas) marked with emojis, so the
   calendar component (#93) and the countdown (#95) can consume them.

## Requirements

- File(s) live in `assets/lists/` (consistent with `cat-jokes.json`,
  `playlist.json`, etc.).
- Schema must support: date (or recurrence rule), title, category/type
  (nap | siesta | snack | alpaca | surprise | important), emoji (for important
  days), and enough structure for the calendar to color-code events by category.
- Must support infinite months (past and future): either a static curated set
  plus a deterministic seeded generator for unbounded ranges, or fully dynamic
  generation with caching. Decide during investigate/plan; preference: seeded
  deterministic generation so any month can be produced on demand and is stable
  across revisits.
- Hand-written vs generated: `generate-lists.mjs` only scans asset dirs; this
  is content, like `cat-jokes.json` (hand-written). If a generator script is
  added, keep it separate and deterministic.

## Out of scope

- Rendering (that is #93), page placement (#94), countdown widget (#95).
