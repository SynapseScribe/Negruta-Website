# #68 — [Pipeline][FEATURE] Black cat with red hat scratching Christmas tree GIF

## Goal

Festive animated content of AI-generated Christmas videos (originally planned as a GIF; user generated videos with ComfyUI instead).

## Asset Source

- User generated 4 videos with ComfyUI (LTX-2.5 i2v, MiniMax H3, Pika H3 Flex T2V), stored in `assets/video/christmas_special/`.
- Decision: commit the videos **as-is** (~47 MB total, 1344x768, 24fps, H.264 + AAC stereo). No compression.

## Placement

- New carousel section placed **before** the "Why we love Negruta" (`.about`, id `negruta`) section in `index.html`.

## Content & Order

1. `LTX-2.5_i2v_00017_.mp4` (featured, first)
2. `LTX-2.5_i2v_00005_.mp4`
3. `MiniMax_H3_00019_.mp4`
4. `Pika_H3_Flex_T2V_00004_.mp4`

(alphabetical after the featured one)

## Behavior

- Reuse the existing `js/carousel.js` mechanism (same prev/next buttons, slide transform) — refactored to support multiple carousels on the page.
- Videos: autoplay (best-effort; browsers block unmuted autoplay before first user interaction, so retry on first interaction), native `controls`, `loop`, `playsinline`.
- Only the active slide's video plays; others are paused.
- Section heading: `🎄 Christmas Special 🎄`.

## Edge Cases

- File size: accepted as-is per user decision (~47 MB).
- Accessibility: `aria-label` on each video; buttons keep existing accessible markup.
- Works in both light and dark themes (reuses existing carousel styles).
- Responsive: videos styled like carousel images (full-width slides; mobile aspect handling).
