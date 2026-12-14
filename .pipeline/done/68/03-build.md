# #68 — Build: Christmas video carousel

## Scope change from original issue

Original issue asked for an animated GIF of a black cat with a red hat scratching a Christmas tree. The user generated 4 videos with ComfyUI instead (LTX-2.5 i2v x2, MiniMax H3, Pika H3 Flex T2V) and asked for a video carousel — same `js/carousel.js` engine as the music carousel (#69), placed before the "Why we love Negruta" (`#negruta`) section.

## Files changed

### `index.html`

- New `<section class="carousel-section" id="christmas-special">` inserted between the `.about` section and the music carousel (i.e. immediately before "Why we love Negruta").
- Reuses the existing carousel structure/classes (`.carousel`, `.carousel-viewport`, `.carousel-track`, `.carousel-slide`, `.carousel-nav`, `.carousel-dots`, `data-carousel`) — zero new layout CSS.
- 4 `<video>` slides in user-chosen order, `LTX-2.5_i2v_00017_.mp4` first (featured):
  1. `LTX-2.5_i2v_00017_.mp4`
  2. `LTX-2.5_i2v_00005_.mp4`
  3. `MiniMax_H3_00019_.mp4`
  4. `Pika_H3_Flex_T2V_00004_.mp4`
- Video attrs: `muted playsinline preload="metadata"` (+ `disablepictureinpicture`, `disableremoteplayback`), `loop`, `controls` only on the active slide. `aria-hidden="true"` on non-active slides (same a11y pattern as the music carousel).
- Poster attribute on every slide points to the section's first video (first frame of `LTX-2.5_i2v_00017_.mp4`) so the section opens with the featured clip's frame visible.
- `data-video="assets/video/christmas_special/<file>.mp4"` on each slide — the generic hook the carousel reads.

### `js/carousel.js`

- Generalized the music-specific carousel into a reusable component:
  - Reads `data-video` from slides; a slide with `data-video` becomes a video slide, otherwise an iframe slide (music carousel unchanged in behavior).
  - `updateControls()` now toggles `video.controls` on the active slide and pauses/plays videos (active plays, others pause + reset to frame 0).
  - New `playVideo(slide)` helper: muted autoplay attempt, falls back to a user-gesture `once` click/keydown listener.
  - Scroll-spy `IntersectionObserver` triggers playback for video slides entering the viewport; pause-all on leave (same threshold 0.6 as music).
  - Nav/dots/keyboard/swipe logic untouched — shared by both carousels.
- `init()` scans `document.querySelectorAll('[data-carousel]')` — both carousels initialize independently; no cross-talk (each observer/callback closes over its own track/slides).

### `style.css`

- New rule: `.video-slide video { width: 100%; height: auto; display: block; background: var(--card-bg); }`
  - `width: 100%` + `height: auto` keeps the native 1344x768 aspect inside the existing fixed-height (500px / mobile 70vw / 85vw) `.carousel-slide` box — same letterbox behavior as the music iframes, no new layout rules.
- No changes to existing carousel/theme/responsive rules.

## Assets

- 4 videos committed as-is (~46.8 MB total, 1344x768, 24 fps, H.264 + AAC stereo) per user decision (no compression, no re-encode).
- `.gitignore` does not exclude them.

## Verification of behavior parity with music carousel

- Prev/next arrows, dots, keyboard (←/→), swipe, autoplay-on-scroll-into-view, pause-on-scroll-away: all inherited from the same code path.
- Autoplay policy: videos are `muted` → muted autoplay is allowed by browsers; unmuted playback requires a user gesture (handled by the `once` fallback listener).
