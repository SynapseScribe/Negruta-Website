# Verify: #95 Countdown to next important Negruta day

## Checks run

- `npm run lint` (eslint): clean, no errors/warnings.
- `npx prettier --check js/countdown.js style.css index.html`: all match
  Prettier style (countdown.js needed one `--write` pass, applied).
- `node --check js/countdown.js`: syntax OK.
- Line endings: LF preserved (`file` reports plain UTF-8 text, no CRLF).
- `git status --verbose`: only intended files touched (`js/countdown.js`
  new; `index.html`, `style.css` modified; stage docs).

## Logic tests (Node, real data file)

Ran `negrutaCountdownNextOccurrence` against
`assets/lists/negruta-important-days.json` with simulated "today" values:

- 2026-12-20 -> winter-solstice Mon Dec 21 2026 (earliest upcoming) ✓
- 2026-12-25 -> christmas-day Fri Dec 25 2026 (same-day semantics) ✓
- 2026-12-31 -> new-years-eve Thu Dec 31 2026 ✓
- 2027-01-01 -> new-years-day Fri Jan 01 2027 (year rollover) ✓
- 2027-05-10 -> national-alpaca-day Sun Jun 06 2027 (Mother's Day May 9
  already passed, correctly skipped) ✓
- thanksgiving (nth-weekday 4/4/11) from Dec 2026 -> Thu Nov 25 2027 ✓
- mothers-day (nth-weekday 7/2/5) -> Sun May 09 2027 ✓
- `once` year 2011 -> null (skipped per spec) ✓
- yearly rollover: from 2027-01-02 -> Sat Jan 01 2028 ✓
- monthly day-31 clamp: from 2027-02-01 -> Sun Feb 28 2027 (clamped,
  identical to calendar.js `negrutaCalMatchesDay` monthly behavior) ✓
- weekly + negative-n nth-weekday spot checks ✓

## Mobile / responsive

- Banner is normal document flow inside the section card - wraps on narrow
  screens, no positioning/z-index risk with the page's floating widgets.
- <=768px: font/padding trim added to the existing calendar mobile block.
- No new breakpoints; `prefers-reduced-motion` already covered globally.

## Pending

- User approval of the PR; live published-page UI check (playwright) only if
  asked (AGENTS 2.3).