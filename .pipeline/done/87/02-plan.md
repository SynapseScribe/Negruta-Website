# Plan: Mini audio player (#87)

## Files

- **Create** `assets/lists/playlist.json` - `[{artist, title, src}]`; seed:
  HaiSam x NGHI - Meo Cung Tình Iu (references the existing BGM file).
- **Create** `assets/audio/playlist/.gitkeep` - folder convention for future
  jukebox tracks (drop MP3s here + add entries to playlist.json).
- **Create** `js/mini-player.js` - player logic (cat-jokes.js idiom: top-level
  const/function, DOMContentLoaded init, async fetch + try/catch).
- **Modify** `index.html` - player markup after `.side-panel-container`;
  `<script src="js/mini-player.js">` after `scrollbar-cat.js` (bgm.js loads
  first, so `window.bgmVideoState` exists; still guarded).
- **Modify** `style.css` - appended `.mini-player` section with comment header
  referencing #87 (same convention as the night-sky scrollbar section).
- Trackers (`.pipeline/issues.txt`, `issues-dependencies.txt`) were already
  updated in the documentation step.

## index.html markup

```
.mini-player (role="group", aria-label) - column flex, bottom-anchored:
  .mini-player-volume        -> slot, height 0 -> 100px on hover/focus-within
    input[type=range]        -> vertical (rotated), aria-label="Volume"
  ul.mini-player-playlist    -> hidden until playlist button clicked
    li > button "artist - title" (aria-current on active)
  .mini-player-controls      -> row:
    button prev (⏮, aria-label="Previous track")
    button play/pause (▶/⏸, aria-label toggles)
    button next (⏭, aria-label="Next track")
    input[type=range] seek (flex: 1, aria-label="Seek")
    button playlist toggle (🎶, aria-expanded, aria-controls)
  audio#mini-player-audio (preload="metadata")
```

## js/mini-player.js behavior

- State: `playlist[]`, `currentIndex`, transition-guarded `bgmPausedByPlayer`.
- Fetch `assets/lists/playlist.json` -> render list buttons; on failure
  console.error + disable transport controls + seek.
- Play/pause toggles icon + aria-label; prev/next wrap around both ends.
- Playlist entry click -> always plays that track (list stays open).
- `ended` -> next track (wrap), playback continues.
- Track change via prev/next preserves the current playing state.
- Seek: `input` -> `currentTime` (guard finite duration); `timeupdate` -> value.
- Volume: `input` -> `audio.volume` (persists across tracks).
- BGM sync: on transition to playing -> `bgmVideoState(true)`; on
  pause/stop/error -> `bgmVideoState(false)`.
- `audio` `error` event -> console.warn + reset UI (paused state) + resume BGM.

## style.css changes (appended section)

- `.mini-player`: fixed, bottom 1rem, right 2.5rem (mobile: 1rem), z-index
  1003, column flex, width 320px / max-width calc(100vw - 2rem), background
  rgba(26, 26, 46, 0.8), 1px gold-tint border, radius 12px, light text.
- Volume slot: height 0 + overflow hidden + `transition: height
var(--transition-speed)`; expands to 100px on `:hover`/`:focus-within`;
  rotated input wrapper; `accent-color: var(--accent)`.
- Playlist: max-height 30vh, overflow-y auto, gold-tint top border when open;
  buttons full-width, left-aligned, hover gold tint, active gold
  (`[aria-current="true"]`).
- Controls: transparent buttons, gold hover, seek accent-color.
- `@media (max-width: 768px)`: right 1rem.
- `@media (prefers-reduced-motion: reduce)`: volume transition none.

## Visual impact

- New fixed overlay bottom-right; never overlaps the night-sky scrollbar;
  ambient treats/snowfall pass over it (consistent with the side panel).
- Player grows upward on hover (volume) and when the playlist opens; the
  controls row stays anchored at the bottom.

## Verification plan (stage 04)

- `npm run lint`, `npm run format` (inspect diff), html-validate on index.html.
- Responsive breakpoint check + visual check (playwright, firefox engine -
  approval requested per AGENTS 5.2).
