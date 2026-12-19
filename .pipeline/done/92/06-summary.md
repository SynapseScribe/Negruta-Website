# Summary: #92 calendar events data

Date: 2026-12-19. Branch: pipeline/92-calendar-events-data. PR #96.

## Delivered

- `assets/lists/negruta-events.json`: 5 event categories (with colors +
  emojis), 11 recurring event templates, 12-title surprise pool for the
  seeded per-month generator (#93).
- `assets/lists/negruta-important-days.json`: 26 emoji-marked important
  days, including Negruta's re-birthday returning from the Void (yearly,
  Oct 27) and Negruta's birthday - born from the Void (one-off, Oct 27
  2011, via the new `once` recurrence type).
- Recurrence schema: `daily`, `weekly`, `monthly`, `yearly`,
  `nth-weekday`, `once` - expressive enough for infinite, deterministic
  months (seeded PRNG in #93 evaluates any rule against any `YYYY-MM`).

## Verification

- JSON valid, unique ids, LF endings, prettier-clean, `npm run lint` clean.
- Pre-commit hook (generate-lists) unaffected by the new content files.

## Follow-ups for later issues

- #93 must implement the recurrence evaluator (all six types, incl. `once`)
  + seeded surprise generation.
- #94 places the calendar after the Christmas Special section (mobile).
- #95 countdown consumes `negruta-important-days.json`.