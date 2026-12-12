# #67 — [Pipeline][FEATURE] Add snowflakes to the page

## Goal

Festive snowfall effect across the entire website.

## Scope & Behavior

- Snowflakes fall **site-wide**, as a background layer behind all content (not inside the game canvas).
- Gentle, slow drift (not a blizzard): subtle count, varied sizes/speeds/opacities.
- Layer must not block interaction: `pointer-events: none`, low z-index (above page background, below content/UI).

## Accessibility

- Respect `prefers-reduced-motion: reduce`: disable snow (or reduce to near-zero/static fallback).

## Performance

- Lightweight implementation (CSS animations or a small dedicated canvas), transform-based motion only (no layout-triggering properties).
- Capped particle count; no unbounded growth; pause when tab hidden if using rAF.

## Edge Cases

- Mobile: keep count low enough to not hurt battery/FPS.
- Dark theme toggle (#1): snow must look good in both themes (white-ish flakes work on both; verify contrast).
- No layout shift or scroll jank on any page/section.

## Decisions (from user)

- Whole page, gentle drift.
- Respect prefers-reduced-motion.
