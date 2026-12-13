# #67 — Build: Add snowflakes to the page

## What was implemented

- **`js/snowflakes.js`** (new, 56 lines): spawns 20 snowflake `<span class="flake">` elements into `.snowfall`, each with randomized glyph (❄ ❅ ❆), size (0.7-2.1rem), opacity (0.45-0.95), fall duration (12-26s), and horizontal drift (`--snow-drift`, -60..+60px). Initial batch uses negative animation delays for a pre-scattered sky; `animationend` recycles each flake (remove + respawn from top) so the effect is continuous with a bounded DOM. A 900ms interval tops the count back up if needed. Entire script is skipped when `prefers-reduced-motion: reduce` matches.
- **`style.css`**: added `--snow-color` (#ffffff dark / #7ea9cc light), `.snowfall` fixed overlay (`inset: 0`, `pointer-events: none`, `z-index: 9997` — just under the treats layer at 9998), `.flake` styles, `@keyframes snow-fall` (transform-only: translateY + drift + rotate), and a reduced-motion rule hiding both `.falling-treats` and `.snowfall`.
- **`index.html`**: `<div class="snowfall" aria-hidden="true">` overlay div + `<script src="js/snowflakes.js">` tag (after `falling-treats.js`, before `game.js`).

## Design decisions

- Mirrors the established `falling-treats.js` pattern (fixed overlay, CSS keyframes, animationend recycling) for consistency.
- Transform/opacity-only animation → compositor thread, no layout/paint per frame, no scroll jank.
- Theme-aware flake color via CSS variable instead of JS theme detection (single source of truth: `html[data-theme]`).
- z-index 9997 puts snow behind treats but above normal content; `pointer-events: none` guarantees zero interaction impact.

## Commits

- None yet — working tree holds #67 changes mixed with uncommitted #65 (treats) work; committing awaits user approval per pipeline rules.

## Post-build fix

- Renamed `js/snowfall.js` → `js/snowflakes.js` (user's uBlock blocked the script by filename).
- Wrapped `js/snowflakes.js` in an IIFE: top-level `const`s (`MIN_FALL_DURATION`, `MAX_FALL_DURATION`, `SPAWN_INTERVAL`) collided with identical names in `falling-treats.js` (classic scripts share the global lexical scope → `SyntaxError: Identifier has already been declared`). IIFE keeps snowflake internals out of global scope.

## Post-build refactor (user request)

- Consolidated `js/falling-treats.js` (#65) + `js/snowflakes.js` (#67) into a single `js/falling-effects.js`: one IIFE, one config-driven `createFallingLayer()` factory called twice (treats: 30 items, 6-14s; snow: 20 items, 12-26s, opacity + `--snow-drift`). Both old files deleted; `index.html` now loads one script. Eliminates the global-scope const-collision class of bugs.

## 2026-12-12 (update) — counts + flake jiggle

- Treats count 15 → 10, snow count 20 → 30 (js/falling-effects.js).
- Flakes now jiggle horizontally: new `flake-jiggle` keyframes (style.css) animating the independent `translate` property (composes with snow-fall's `transform`, no override); `.snowfall .flake` lists both animations (`animation-name: snow-fall, flake-jiggle`, iteration `1, infinite`, direction `normal, alternate`).
- `createFallingLayer` gained an optional `jiggle: { minPx, maxPx, minPeriod, maxPeriod }` config: sets per-flake `--jiggle` amplitude + a second animationDuration/animationDelay (random phase). Snow uses `{ minPx: 6, maxPx: 18, minPeriod: 4, maxPeriod: 8 }` — deliberately subtler than the canvas example (~±66px sway).
- npm run lint: PASS; node --check: PASS; graphify updated.

## 2026-12-12 (update 2) — speeds inverted

- Swapped fall durations (js/falling-effects.js): treats 6-14s -> 12-26s (slow rain), flakes 12-26s -> 7-15s (fast drift). Net effect: snow now falls faster than treats (flake avg 11s vs treat avg 19s per 120vh fall).
