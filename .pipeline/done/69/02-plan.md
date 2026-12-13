# #69 — Plan: Christmas songs playlist

## Files & changes

1. **`index.html`**
   - New section `<section class="christmas-playlist" id="christmas-playlist">` placed after the `.about` section (`#negruta`) and before the photos carousel (`#negruta-carousel`).
   - Contents: `<h3>🎄 Christmas Bongo Cat 2023 🎄</h3>`, responsive `.playlist-embed` wrapper containing a `youtube-nocookie.com` iframe (`src="https://www.youtube-nocookie.com/embed/videoseries?list=PLbaA51y7FXDnLYSOkpUMfX85hgnHc0U5G"`), and a `.playlist-fallback` paragraph linking to the public playlist (`https://www.youtube.com/playlist?list=...`, `target="_blank" rel="noopener"`).
   - New `<script src="js/christmas-player.js"></script>` after `js/game.js`.
2. **`style.css`** — appended rules: `.christmas-playlist` (card styling: `--card-bg`, accent border, 15px radius), `.christmas-playlist h3` (gold `#d4af37`, centered), `.playlist-embed` (relative, 16/9 aspect-ratio), `.playlist-embed iframe` (absolute inset, border 0), `.playlist-fallback` (centered, secondary text, accent link).
3. **`js/christmas-player.js`** — new file:
   - `matchMedia("(max-width: 767px)")` check; on match, set iframe `src` to the embed URL **without** `?list=` (plain single-video player); on mismatch, restore the playlist URL.
   - Runs on load and on every breakpoint cross (`change` event); guarded for browsers without `matchMedia`.
   - No autoplay: playback only starts from the embed's own controls (browsers block unmuted autoplay anyway).

## Visual impact

- New card section between "Why we love Negruta" and the carousel; consistent card look (bg/border/radius) in both themes via existing CSS variables.
- Gold heading is decorative and theme-independent (reads fine on both dark and light card backgrounds).

## Mobile/desktop considerations

- Desktop: full playlist panel inside the embed (user can pick tracks).
- Mobile (< 768px): playlist panel hidden by using the no-`list=` embed URL — single video, larger controls.
- Responsive via fluid width + fixed aspect ratio; no fixed pixel sizes anywhere in the new CSS.

## Verification plan

- `npm run lint` (eslint) must pass.
- `npm run format` (prettier) applied; revert any out-of-scope prettier churn so the PR diff stays limited to this feature.
- HTML structure sanity check (tag balance) + diff review.
- Fallback link + embed URL reachable (HEAD request).
