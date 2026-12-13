# #67 — Plan: Add snowflakes to the page

## Files & changes

1. **`js/snowflakes.js` (new)** — ambient snowfall, site-wide:
   - Fixed cap of `FLAKES_ON_SCREEN = 20` flakes (subtle by design; treats rain is denser).
   - Randomized per flake: glyph from `❄ ❅ ❆`, font-size 0.7-2.1rem, opacity 0.45-0.95, fall duration 12-26s, horizontal drift via `--snow-drift` custom property (-60..+60px).
   - Initial batch spawns with negative `animation-delay` so the sky is pre-scattered on load (no "all start at top" wave).
   - Flakes recycle forever: on `animationend` the element is removed and a new one spawns from the top (bounded DOM — no unbounded growth). A 900ms safety interval tops the count back up if flakes are ever removed externally.
   - Skips entirely under `prefers-reduced-motion: reduce` (JS guard + CSS rule).
2. **`style.css`** —
   - `--snow-color: #ffffff` (dark theme) / `#7ea9cc` (light theme, cool blue so flakes stay visible on white).
   - `.snowfall` overlay: `position: fixed; inset: 0; pointer-events: none; z-index: 9997` (just under treats' 9998).
   - `.flake`: absolute, `top: -8vh`, color from variable, transform-only keyframe animation.
   - `@keyframes snow-fall`: translateY(-10vh → 110vh) + translateX(var(--snow-drift)) + rotate(0→180deg), linear, single iteration.
   - `prefers-reduced-motion: reduce` hides `.falling-treats, .snowfall`.
3. **`index.html`** — `<div class="snowfall" aria-hidden="true">` right after the treats overlay; `<script src="js/snowflakes.js">` after `falling-treats.js`.

## Visual impact

- Subtle vs. the treats: fewer particles, 12-26s falls (vs. fast treat rain), low opacity, gentle drift.
- Works in both themes via `--snow-color`; no effect on game canvas, layout, or interaction (`pointer-events: none`).

## Mobile/desktop

- Fixed modest count (20) keeps battery/FPS fine on mobile; transform-only animation stays compositor-friendly.
