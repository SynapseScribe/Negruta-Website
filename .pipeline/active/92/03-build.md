# Build: #92 calendar events data

Date: 2026-12-19. Branch: pipeline/92-calendar-events-data.

## Changes

- **`assets/lists/negruta-events.json`** (new):
  - `version: 1`
  - `categories[]` (5): long-nap, siesta, snack-break, alpaca-meeting,
    surprise - each with `{id, label, emoji, color}`.
  - `events[]` (11 recurring templates): midnight mega-nap (daily, band
    00-06), morning ultra-long nap (daily, 06-12), post-lunch siesta (daily,
    12-18), morning snack break + evening snack raid (daily), Wednesday alpaca
    meeting (weekly, ISO weekday 3), Saturday zoomies hour (weekly, weekday 6),
    first-of-month mega nap (monthly day 1, bands 00-12), last-Sunday cuddle
    pile (nth-weekday, n=-1), summer solstice super-siesta (yearly 6/21),
    winter comfort-day marathon (yearly 1/15).
  - `surprisePool[]` (12 titles) for the seeded per-month surprise generator
    that #93 will implement.
- **`assets/lists/negruta-important-days.json`** (new):
  - `version: 1`, `days[]` (9): New Year's Day, Valentine's Day, April
    Fools', National Alpaca Day (6/6), International Cat Day (8/17),
    Halloween, Christmas Eve, Christmas Day, New Year's Eve - each with an
    emoji and a `yearly` recurrence.

## Schema (as built)

- Recurrence types: `daily`, `weekly` (+`weekday` ISO 1=Mon..7=Sun),
  `monthly` (+`day`, clamped to month length), `yearly` (+`month`,`day`),
  `nth-weekday` (+`weekday`,`n` (negative = from end), optional `month`).
- `bands`: `[startBand, endBandExclusive]` over 6-hour bands
  (0=00-06, 1=06-12, 2=12-18, 3=18-24); omitted = all-day.

## Notes

- No generator script added: the recurrence schema + seeded PRNG (in #93)
  gives infinite, consistent months without a build step. `generate-lists.mjs`
  and the pre-commit hook are unaffected (they only manage the three
  inventory lists).