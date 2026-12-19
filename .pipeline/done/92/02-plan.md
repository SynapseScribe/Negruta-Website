# Plan: #92 calendar events data

Date: 2026-12-19.

## Files

1. **`assets/lists/negruta-events.json`** (new) - event catalog:
   - `version`: schema version (integer, start at 1).
   - `categories[]`: `{id, label, emoji, color}` - color is a hex string the
     calendar uses to tint 6-hour bands. Categories: `long-nap`, `siesta`,
     `snack-break`, `alpaca-meeting`, `surprise`.
   - `events[]`: `{id, title, category, recurrence, bands?}` - recurring
     event templates. `bands` = `[startBand, endBandExclusive]` over the
     4 six-hour bands (0=00-06, 1=06-12, 2=12-18, 3=18-24); omit for
     all-day events.
   - `surprisePool[]`: `{title, category}` - flavour titles the seeded
     generator in #93 samples for surprise variety per month.

2. **`assets/lists/negruta-important-days.json`** (new) - important days:
   - `version`: schema version.
   - `days[]`: `{id, title, emoji, recurrence}` - emoji-marked, consumed by
     #93 (rendering) and #95 (countdown).

## Recurrence schema (shared by both files)

Object with a `type` discriminator; weekdays use ISO 8601 (1=Mon .. 7=Sun):

- `{"type": "daily"}`
- `{"type": "weekly", "weekday": 1-7}`
- `{"type": "monthly", "day": 1-31}` (clamped to month length, e.g. day 31
  in February -> Feb 28/29)
- `{"type": "yearly", "month": 1-12, "day": 1-31}`
- `{"type": "nth-weekday", "weekday": 1-7, "n": int, "month": 1-12 optional}`
  - `n` positive = nth from start (1 = first), negative counts from end
    (-1 = last). `month` restricts to one month, omit for every month.

Evaluation rules live in #93's JS; this file is the single source of truth
for content, so no parallel state is introduced.

## Content

- Events: daily ultra-long naps (00-06, 06-12), daily post-lunch siesta
  (12-18), daily snack breaks (morning + evening), weekly Wednesday alpaca
  meeting, weekly Saturday zoomies/surprise, monthly first-day mega nap,
  yearly recurring flavour. Surprise pool: ~10 amusing titles.
- Important days: New Year's Day, Valentine's Day, April Fools', National
  Alpaca Day (Jun 6), International Cat Day (Aug 17), Halloween, Christmas
  Eve, Christmas Day, New Year's Eve. All with emojis; user can tweak freely.

## Colors (initial palette, tweakable in #93)

- long-nap `#5b4a9e` (indigo), siesta `#4a7fb5` (blue),
  snack-break `#d98e32` (amber), alpaca-meeting `#3f9e7d` (green),
  surprise `#c2517f` (magenta).

## Verification

- `node -e` JSON.parse both files; `npm run lint`; `npm run format` then
  confirm git diff shows no unexpected reformatting elsewhere; confirm LF
  endings; pre-commit hook regenerates the three inventories cleanly.
