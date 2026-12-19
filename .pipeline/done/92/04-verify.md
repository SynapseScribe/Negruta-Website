# Verify: #92 calendar events data

Date: 2026-12-19.

## Checks

- JSON validity: both files parse with `JSON.parse` - OK.
- `npm run lint` (eslint): clean, no errors.
- `npm run format` (prettier): run; new JSON files came out prettier-clean
  (2-space indent, trailing newline). Prettier also normalized some
  pre-existing non-clean files in the worktree (js/night-scrollbar.js,
  js/scrollbar-cat.js, js/cat-jokes.js, scripts/generate-lists.mjs,
  data/cat-news.json, .pipeline/done/89/*) - formatting-only, left
  unstaged for the owner to decide; not part of this issue's commit.
- Line endings: both new JSON files are LF (AGENTS 1.1) - OK.
- Backtick balance in stage .md files checked (prettier markdown hazard,
  AGENTS 2.2) - all even, nothing mangled.
- Pre-commit hook ran `generate-lists` successfully; the three inventory
  lists were unchanged (no asset dirs touched).

## Result

PASS. Data layer ready for #93 (calendar component) and #95 (countdown).