# #67 — Summary: Add snowflakes to the page

## What shipped

- Site-wide snowfall: 30 flakes, gentle-to-fast drift with horizontal jiggle, varied glyphs/sizes/opacities/durations.
- Theme-aware flake color via `--snow-color` CSS variable (white on dark, cool blue on light).
- Accessibility: layer is `aria-hidden="true"` + `pointer-events: none`; fully disabled under `prefers-reduced-motion: reduce`.
- Performance: transform/opacity-only keyframes (compositor thread), bounded DOM via animationend recycling, no layout/paint per frame, no scroll jank.

## Files changed

- `js/falling-effects.js` (new — consolidates the treats + snow ambient layers into one config-driven factory)
- `style.css` (snow overlay, flake styles, keyframes, reduced-motion rule)
- `index.html` (snowfall overlay div + script tag)
- Pipeline records: `.pipeline/active/67/*.md` → moved to `.pipeline/done/67/`

## Related

- Treats layer (from #65 spec work) shipped in the same consolidated module; issue #65 (global leaderboard) remains open.
- Issues #68 (cat GIF) and #69 (Christmas playlist) are independent and queued next.
