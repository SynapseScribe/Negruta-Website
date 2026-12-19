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
  - `version: 1`, `days[]` (26): New Year's Day, National Pizza Day (2/9),
    Valentine's Day, Pi Day (3/14), Spring Equinox (3/20), April Fools',
    Earth Day (4/22), May the 4th (5/4), Cinco de Mayo (5/5), Mother's Day
    (2nd Sunday of May), National Alpaca Day (6/6), Father's Day (3rd Sunday
    of June), International Cat Day (8/17), Autumn Equinox (9/22),
    International Coffee Day (10/1), Negruta's re-birthday returning from
    the Void (10/27, yearly), Negruta's birthday - born from the Void
    (10/27/2011, one-off), National Cat Day (10/29), Halloween, Thanksgiving
    (4th Thursday of Nov), Guy Fawkes Night (11/5), Winter Solstice (12/21),
    Christmas Eve, Christmas Day, Boxing Day (12/26), New Year's Eve - each
    with an emoji; fixed dates use `yearly`, floating ones use `nth-weekday`,
    and the one-off 2011 birthday uses `once`.

## Schema (as built)

- Recurrence types: `daily`, `weekly` (+`weekday` ISO 1=Mon..7=Sun),
  `monthly` (+`day`, clamped to month length), `yearly` (+`month`,`day`),
  `nth-weekday` (+`weekday`,`n` (negative = from end), optional `month`),
  `once` (+`year`,`month`,`day`) - a single fixed historical date that
  occurs in exactly one year (added for Negruta's 2011 birth from the
  Void; #93's evaluator must match it only in that year).
- `bands`: `[startBand, endBandExclusive]` over 6-hour bands
  (0=00-06, 1=06-12, 2=12-18, 3=18-24); omitted = all-day.

## Notes

- No generator script added: the recurrence schema + seeded PRNG (in #93)
  gives infinite, consistent months without a build step. `generate-lists.mjs`
  and the pre-commit hook are unaffected (they only manage the three
  inventory lists).