# 03-build — #81: Random joke speech bubble + meow sound when clicking each cat

## Implemented

1. `index.html`
   - `<div class="cat-jokes-stage">` wrapper around the section's `<img>` (positioning + container-query context).
   - 3 transparent `<button class="cat-hotspot" data-cat="0|1|2">` overlays (one per cat, covering cat + drawn oval), each with a descriptive `aria-label`.
   - 3 `<div class="joke-bubble" id="joke-bubble-0|1|2" role="status">` overlays positioned inside the drawn speech-bubble ovals; empty until first click.
   - `<script src="js/cat-jokes.js">` added after `js/cat-news.js`.
2. `style.css`
   - `.cat-jokes-stage`: `position: relative; max-width: 600px; margin: 0 auto; container-type: inline-size`.
   - `.cat-hotspot`: absolute transparent button, hover tint, `:focus-visible` accent outline; per-cat geometry in `%`.
   - `.joke-bubble`: absolute centered text, `pointer-events: none`, `overflow: hidden`, `font-size: 0.75rem` fallback then `font-size: 2cqw` (scales with stage width), `line-height: 1.3`; per-cat geometry in `%`; pop-in keyframe animation, disabled under `prefers-reduced-motion`.
3. `js/cat-jokes.js` (new)
   - Unique top-level names (`catJokeMeowSources`, `catJokePool`, `lastJokeIndexByCat`, `pickJokeIndex`, `playCatMeow`, `showCatJoke`, `initCatJokes`) — no collisions with `js/game.js` globals.
   - Fetches `assets/lists/cat-jokes.json` on DOMContentLoaded; guards missing section; catches fetch errors to console.
   - Click → offset-rotation pick (no consecutive repeat per cat), sets bubble text, restarts pop animation, plays that cat's meow (`new Audio(...).play().catch()`).
   - Meow mapping: orange = `dragon-studio-cartoon-kitten-meow-487668.mp3`, white = `dragon-studio-cartoon-cat-meow-487661.mp3`, gray = `freesound_community-angry-cat-meow-82091.mp3`.

## Notes

- Prettier reformatted two pre-existing `cursor:` rules in `style.css` during `npm run format`; reverted that unrelated churn (same policy as #80) so the diff stays scoped.
- Bubble text scales proportionally with the photo at every breakpoint (`cqw`), so nothing clips at any width; on phones the text is small but proportional — consistent with the #78 decision "keep the section as one image, scaled down on small screens".

## Fix (user review 2026-12-16)

- User reported joke text "barely visible / transparent" in the dark theme: the bubble text inherited `var(--text)` (`#f4f4f4` in dark mode) while the speech-bubble ovals are white artwork in every theme → light-on-white. Fixed by pinning `.joke-bubble { color: #1a1a1a; }` so the joke text is always dark on the white ovals, theme-independent.
