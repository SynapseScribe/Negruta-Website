# 02-plan — #81: Random joke speech bubble + meow sound when clicking each cat

## Changes

1. `index.html`
   - Wrap the section's `<img>` in `<div class="cat-jokes-stage">` (positioning context + container query context).
   - Add 3 transparent `<button class="cat-hotspot cat-hotspot-{orange,white,gray}" data-cat="0|1|2">` overlays covering each cat + its drawn oval (geometry in `%`, keyboard accessible).
   - Add 3 `<div class="joke-bubble joke-bubble-{orange,white,gray}" role="status">` overlays positioned inside the drawn ovals; empty until first click.
   - Add `<script src="js/cat-jokes.js">` after `js/cat-news.js`.
2. `style.css` (after `.cat-jokes img`, ~line 307)
   - `.cat-jokes-stage`: `position: relative; max-width: 600px; margin: 0 auto; container-type: inline-size;`
   - `.cat-hotspot`: absolute transparent button, `cursor: pointer`, subtle hover tint, `:focus-visible` outline using `var(--accent)`.
   - Per-cat hotspot geometry in `%` (measured off the square photo).
   - `.joke-bubble`: absolute, centered text, `pointer-events: none`, `font-size: 0.75rem` fallback then `font-size: 2cqw` (scales with stage width), `line-height: 1.3`, pop-in keyframe animation, disabled under `prefers-reduced-motion`.
   - Per-cat bubble geometry in `%` (inset inside the drawn ovals so text stays on the white artwork).
3. `js/cat-jokes.js` — **create**
   - Unique top-level names only (`catJokePool`, `lastJokeIdByCat`, `initCatJokes`) to avoid collisions with `js/game.js` globals.
   - `fetch("assets/lists/cat-jokes.json")` on DOMContentLoaded; guard for missing section; `catch` logs to console.
   - Per-cat click: pick joke with no-repeat offset rotation vs that cat's last joke id, set bubble `textContent`, restart pop animation (remove class → force reflow → re-add), play that cat's meow via `new Audio(src).play().catch()`.

## Visual impact

- Desktop: bubbles fill the artwork's empty ovals; text scales with the 600px image. Mobile: identical proportions, everything shrinks together (single image per user decision).
- Dark/light themes unaffected (overlays are transparent over the artwork).
- No new media queries; no layout shift on load (bubbles start empty).

## Mobile / desktop considerations

- `%` geometry + `cqw` typography keep the same visual ratio at all widths.
- Hotspot buttons are touch-friendly (whole cat + oval area) and keyboard focusable.

## Sub-issues

None — single cohesive change.

## Verification

- `npm run lint`, `npm run format`; confirm prettier leaves my edits stable; LF line endings preserved.
- JSON already valid (#79). No broken links (no new nav entries).
- Playwright UI test only if user approves (AGENTS.md 5.2).
