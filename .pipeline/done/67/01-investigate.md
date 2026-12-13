# #67 — Investigate: Add snowflakes to the page

## Existing patterns found

- `js/falling-treats.js` + `.falling-treats` CSS (issue #65 work): fixed full-viewport overlay, `pointer-events: none`, CSS keyframe fall, per-element randomized inline styles, cleanup on `animationend`, `prefers-reduced-motion` hides the layer. This is the established pattern for ambient effects — snowfall mirrors it.
- Theme system: `html[data-theme="light"]` overrides CSS custom properties (`style.css`), so a `--snow-color` variable gives correct contrast in both themes with one rule each.
- Script loading: plain `<script src>` tags at end of `<body>` in `index.html` (no modules/bundling).
- z-index landscape: treats overlay uses 9998; snowfall uses 9997 (sits just below treats, above normal content). `pointer-events: none` means no interaction is ever blocked.

## Affected files

- `index.html` — two overlay divs + one script tag
- `style.css` — `--snow-color` in `:root` and light theme; `.snowfall`/`.flake`/`@keyframes snow-fall`; reduced-motion rule
- `js/snowflakes.js` — new file

## Browser compatibility

- CSS keyframes on `transform`/`opacity` only (composited, no layout/paint per frame) — works everywhere CSS animations work.
- `prefers-reduced-motion` media query — standard, degrades gracefully (effect simply not suppressed on ancient browsers, but they still render).
- No new JS APIs used beyond what `falling-treats.js` already relies on.

## Responsive impact

- Count scales with viewport area, capped at 45 flakes (mobile gets ~15-20) — battery/FPS safe.
- `position: fixed; inset: 0` overlay causes no layout shift or scroll jank.
