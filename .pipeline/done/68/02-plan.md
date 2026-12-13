# Stage 02 — Plan: Christmas Special video carousel (issue #68)

## Files to change

1. **`index.html`** — insert one new section before `<section id="about">` (~line 61):
   - `<section class="carousel christmas-videos" id="christmas-videos">`
   - `<h3>🎄 Christmas Special 🎄</h3>`
   - `.carousel-container` wrapper reusing existing `.carousel-prev`/`.carousel-next` buttons with `onclick="moveSlide(this, ±1)"` (same signature as the updated photo carousel)
   - `.carousel-slides` with 4 `<video>` elements, order:
     1. `LTX-2.5_i2v_00017_.mp4` (featured, first per user)
     2. `LTX-2.5_i2v_00005_.mp4`
     3. `MiniMax_H3_00019_.mp4`
     4. `Pika_H3_Flex_T2V_00004_.mp4`
   - Video attrs: `controls loop playsinline preload="metadata"`, `aria-label` per video
   - No GIF, no `assets/negruta-christmas.gif` reference (never referenced anywhere)

2. **`style.css`** — append after the `.christmas-playlist` block:
   - `.christmas-videos` — same card styling as `.christmas-playlist` (card-bg, padding 2rem, radius 15px, margin-top 3rem, 1px accent border, transition)
   - `.christmas-videos h3` — gold `#d4af37`, centered (mirrors `.christmas-playlist h3`)
   - `.christmas-videos .carousel-slides video` — `width: 100%; flex-shrink: 0; height: auto;`
     - `height: auto` → native 7:4 ratio at every breakpoint (all 4 videos share 1344×768 dimensions → no media query override needed)
     - `.carousel-slides` container has no fixed height (only `.carousel-slides img` does), so the container grows to the video's native height → no clipping

3. **`js/carousel.js`** — multi-carousel refactor + video autoplay already implemented (previous session, matches investigate decisions):
   - `moveSlide(button, direction)` scoped via `button.closest(".carousel")`, per-container state in `slides.dataset.currentSlide`
   - `attemptPlay` respects `prefers-reduced-motion`; blocked autoplay retries on first pointerdown/keydown
   - `syncVideos` plays only the active slide's videos, pauses the rest
   - `initVideoCarousels` on DOMContentLoaded
   - Only fix: missing trailing newline at EOF

## No changes

- No new files, no dependencies, no HTML/CSS/JS linting config changes
- `assets/negruta-christmas.gif` untouched (stale asset, out of scope)

## Visual impact

- New card section between the photo carousel and About, visible in all themes (card-bg adapts)
- Desktop: videos render 800×~457 (native 7:4) inside the 800px carousel container
- Mobile: native 7:4 (e.g. ~360×206), no cropping; photos keep their 3:4 mobile rule (img-only selector)
- First video autoplays when possible (best effort; gesture retry for blocked autoplay)
