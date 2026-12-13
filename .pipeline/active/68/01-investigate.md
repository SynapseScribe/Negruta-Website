# Issue #68 — Investigate: Christmas videos carousel (replaces GIF plan)

## Context

Issue #68 was originally "Black cat with red hat scratching Christmas tree GIF". The user generated
actual videos with ComfyUI instead, so the GIF approach is dropped in favour of a video carousel.

## Assets (already on disk, uncommitted)

`assets/video/christmas_special/` — 4 files, all 1344x768 (7:4), 24 fps, H.264 + AAC stereo, total ~47 MB:

1. `LTX-2.5_i2v_00017_.mp4` (4.3 MB) — user-requested FIRST slide
2. `LTX-2.5_i2v_00005_.mp4` (14 MB)
3. `MiniMax_H3_00019_.mp4` (20.6 MB)
4. `Pika_H3_Flex_T2V_00004_.mp4` (8 MB)

## Existing carousel mechanism (`js/carousel.js`)

- Single global `currentSlide`; `moveSlide(button, direction)` queries the FIRST `.carousel-slides`
  on the page → only one carousel per page is supported today.
- Slides are flex children; navigation via `transform: translateX(-100% * n)`.
- Photo carousel HTML: `<section class="carousel" id="negruta-carousel">` → `.carousel-container`
  (max-width 800px, border, shadow) → prev/next buttons + `.carousel-slides` (overflow hidden).
- CSS: `.carousel-slides img { width: 100%; flex-shrink: 0; height: 400px; object-fit: cover; }`
  plus a mobile media query switching to `aspect-ratio: 3/4`.

## Refactor feasibility

Fully feasible. `moveSlide(button, direction)` receives the button, so scoping via
`button.closest(".carousel")` makes it multi-carousel capable with no HTML API change
(inline `onclick="moveSlide(this, ±1)"` handlers keep working). Per-container state moves to
`slides.dataset.currentSlide`.

## Autoplay constraints (best effort)

- Chrome/Edge/Safari block unmuted autoplay without prior user interaction or high Media
  Engagement Index; Firefox blocks audible autoplay by default.
- Strategy: call `play()` on load and on every slide change; on `NotAllowedError`, register a
  one-shot `pointerdown`/`keydown` listener that retries playback on the first user gesture.
- `playsinline` prevents iOS fullscreen takeover; `preload="metadata"` avoids loading all 4
  videos up front (~47 MB).
- `prefers-reduced-motion` (site already honours it for snowfall/treats): skip autoplay
  entirely; users press play via native controls.

## Placement & styling

- Insert new `<section class="carousel christmas-videos" id="christmas-videos">` immediately
  before `<section class="about" id="negruta">` ("Why we love Negruta").
- Heading: `<h3>` styled like `.christmas-playlist h3` (gold `#d4af37`, centered).
- Videos: `height: auto` → intrinsic 7:4 ratio, no crop on any breakpoint (all videos share
  the same dimensions, so no media-query override needed).
- No side-panel quick link added — consistent with the #christmas-playlist section (#69).

## Files affected

- `index.html` — new section + 2 existing `onclick` handlers unchanged in signature (no edit needed)
- `js/carousel.js` — multi-carousel refactor + video autoplay logic
- `style.css` — `.christmas-videos` spacing/heading + `.carousel-slides video` sizing
- `assets/video/christmas_special/*.mp4` — 4 new files to commit

## Notes

- `.pipeline/issues.txt` already lists #68 as OPEN; update to CLOSED on completion.
- No dependency impact (issues-dependencies.txt: #68 independent).
