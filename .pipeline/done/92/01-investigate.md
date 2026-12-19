# Investigate: #92 calendar events data

Date: 2026-12-19. Branch: pipeline/92-calendar-events-data.

## Findings

- `assets/lists/` holds two kinds of data:
  - Generated inventories (`meow-sounds.json`, `playlist.json`,
    `negruta-images.json`) - flat arrays of site-relative path strings,
    rewritten by `scripts/generate-lists.mjs`. The pre-commit hook runs the
    generator and `git add assets/lists`, so any new file in this directory is
    auto-staged on commit (good) but the generator must never touch our new
    files (it only writes the three named inventories - confirmed safe).
  - Hand-written content (`cat-jokes.json`) - flat array of objects with
    `{id, text, source, added}`. This is the precedent for #92's data.
- `npm run lint` = eslint over the repo (JS only; JSON is not linted).
  `npm run format` = prettier over everything, including JSON (2-space
  indent, trailing newline). New JSON should be written prettier-clean.
- Consumers to come: #93 (calendar component reads events + categories),
  #95 (countdown reads important days). No existing JS consumes these files
  yet, so the schema is free to design.
- Line endings must stay LF (AGENTS 1.1); generator writes LF via
  `writeFileSync(..., "utf8")` - our hand-written files must match.
- Browser compatibility: plain JSON fetched like other lists; no concerns.
- Responsive impact: none for this issue (data only).

## Decision

Two hand-written files in `assets/lists/`, following the cat-jokes precedent,
with a recurrence schema expressive enough for infinite months: the calendar
JS (#93) evaluates recurrence rules against any `YYYY-MM`, and a seeded PRNG
(implemented in #93) samples the surprise pool for extra variety. Data layer
stays declarative; no generator script needed (noted in spec as optional).
