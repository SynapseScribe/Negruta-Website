# Build: Mini audio player (#87)

## Files created / modified

- **Create** `assets/lists/playlist.json` - playlist manifest
  `[{artist, title, src}]`; seeded with the BGM track
  (HaiSam x NGHI - Meo Cung Tình Iu) so the player is immediately playable.
  Future tracks: drop MP3s into `assets/audio/` + add entries here.
- **Create** `js/mini-player.js` - player logic (cat-jokes.js idiom: top-level
  const/function, `DOMContentLoaded` init, async fetch + try/catch).
- **Modify** `index.html` - player markup after `.side-panel-container`;
  `<script src="js/mini-player.js">` last (bgm.js loads first, so
  `window.bgmVideoState` exists; still guarded with `if`).
- **Modify** `style.css` - appended `.mini-player` section (comment header
  references #87, same convention as the night-sky scrollbar section).

## Open-question resolutions (from 00-spec.md)

1. **BGM coordination**: coexist. Playing the mini player pauses the site BGM
   via `window.bgmVideoState(true)`; pausing resumes it (`false`). Transition-
   guarded (only notify on playing<->paused flips), counter-safe with bgm.js.
   The BGM track is seeded as playlist entry #1.
2. **Volume on touch**: sticky `:hover` after tap reveals the volume slot (no
   extra speaker button - keeps the player compact). `:focus-within` also
   expands it for keyboard users.
3. **Playlist metadata**: JSON manifest (`assets/lists/playlist.json`),
   following the existing `cat-jokes.json` / `meow-sounds.json` convention -
   not a hard-coded JS array. Fetch failure degrades gracefully (controls
   disabled + console.error).
4. **Theming**: deep-dark always (hardcoded `rgba(26, 26, 46, 0.8)` panel +
   `#f4f4f4` text); `var(--accent)` gold for sliders/active track/hover
   (gold is theme-invariant).

## Layout note (vs 00-spec sketch)

The spec sketch listed seek as its own row; the build merges seek into the
controls row (`[prev][play/pause][next][seek][playlist]`) to keep the player
compact per the user requirement. The volume slot sits at the TOP of the
stack; on hover/focus its height animates 0 -> 100px, so the player grows
upward only - the controls row (bottom-anchored `position: fixed`) never
moves. The vertical slider is a native range rotated -90deg inside a fixed
24x100 wrapper (pure CSS transform = identical on Chrome/Edge/Firefox).

## Behavior implemented (js/mini-player.js)

- Fetches `assets/lists/playlist.json`; renders `artist - title` buttons;
  empty/failed playlist disables transport controls + seek.
- Play/pause toggles icon (▶/⏸) + aria-label; first play loads track 0.
- Prev/next wrap around at both ends and preserve the current playing state.
- Playlist entry click always plays that track; list stays open; active track
  gets `aria-current="true"` + gold text.
- `ended` auto-advances to the next track (wrap), playback continues.
- Seek: `input` -> `currentTime` (guards non-finite/zero duration);
  `timeupdate` -> seek value.
- Volume: `input` -> `audio.volume` (persists across tracks).
- `error` event -> console.warn + reset UI + resume BGM.
- Playlist toggle button: `aria-expanded` kept in sync.

## CSS implemented (style.css, appended section)

- `.mini-player`: fixed, bottom 1rem, right 2.5rem (desktop clears the 22px
  night-scrollbar overlay: 0.5rem + 22px + gap), z-index 1003, column flex,
  320px wide (max-width calc(100vw - 2rem)), rgba(26,26,46,0.8) background,
  gold-tint border, 12px radius.
- Volume slot: height 0 + overflow hidden, `transition: height
var(--transition-speed)`; expands to 100px on `.mini-player:hover` /
  `.mini-player-volume:focus-within`; rotated input; accent-color.
- Playlist: max-height 30vh scroll; buttons full-width left-aligned, gold hover
  tint, gold active.
- Controls: transparent buttons, gold hover tint, seek flexes to fill.
- `@media (max-width: 768px)`: right 1rem (overlay hidden there).
- `@media (prefers-reduced-motion: reduce)`: volume transition none.

## Checks run

- `npm run lint` - pass (no warnings/errors).
- `npm run format` - pass; only side effect: prettier added trailing newlines
  to `.pipeline/active/87/00-spec.md` and `data/cat-news.json` (harmless).
- `node --check js/mini-player.js` - pass.
- `assets/lists/playlist.json` parses (ConvertFrom-Json) - 1 track.

## Follow-up (user request, same PR)

- Hover reveals the playlist: `@media (hover: hover)` rule shows
  `.mini-player-playlist[hidden]` while the player is hovered; keyboard parity
  via `.mini-player:has(:focus-visible)` (not `:focus-within`, so a mouse click
  on a control does not stick the list open). The playlist button remains the
  pin/toggle for touch devices (no hover).
- Always-visible now-playing line: new `<p class="mini-player-now">` row above
  the controls (`aria-live="polite"`), placeholder "no track playing" until the
  first track loads; `js/mini-player.js` updates it in `loadMiniPlayerTrack`.
  Single line with ellipsis truncation.

## Follow-up 2 (2026-12-18): BGM consolidation

- **Single music element.** `js/bgm.js` deleted and `#bgmAudio` removed from
  `index.html`; the playlist player's `#mini-player-audio` is now the only `<audio>`
  on the page. Playlist track 0 is the BGM file (identical src), so "BGM started" and
  "player started" are one and the same state: pause icon, now line and seek bar all
  follow natively. `loadMiniPlayerTrack` sets `loop = index === 0` (BGM loop
  semantics; other tracks still advance on `ended`).
- **Autoplay policy consolidated into mini-player.js.** On load: audible `play()`
  attempt → on rejection, muted fallback (muted autoplay is generally allowed) →
  first pointerdown/keydown anywhere unmutes and resumes if paused. Hover is not a
  user-activation gesture, so it cannot unlock audible playback.
- **Video coordination fixed while moving.** The old bgm.js delegated `play`/`pause`/
  `ended` via bubble-phase document listeners, but media events do not bubble, so it
  never fired; the consolidated module delegates in capture phase (`addEventListener(...,
true)`), which fires for non-bubbling events. `window.bgmVideoState` is still
  exported for `js/christmas-player.js`; comments in `js/carousel.js` and
  `js/christmas-player.js` updated to point at `js/mini-player.js`.
- Removed: `syncMiniPlayerBgm`/`miniPlayerBgmPaused` (no second element to sync);
  the play/pause handler's dead `-1` branch (init always loads track 0).

## Follow-up 3 (2026-12-18): wheel volume

- `wheel` listener on `#mini-player-volume-input` (`{ passive: false }` so
  `preventDefault` works): wheel-up raises, wheel-down lowers the volume.
- Step = |deltaY| (line-mode deltas x40) / 2000, capped at 0.5 per event: one
  mouse notch = 0.05, trackpad change scales with scroll distance. Clamped 0..1;
  the range input value mirrors `audio.volume` so the thumb tracks the wheel.
- `preventDefault` scoped to the bar: page scroll elsewhere is unaffected.

## Follow-up 4 (2026-12-18): play-button double-toggle

- `registerGestureUnlock` no longer calls `playMusic()` when audio is paused; the
  unlock only clears `muted`. Playback starts exclusively from the play/pause button
  or a playlist entry click, both user gestures, so `play()` runs with transient user
  activation even in browsers that block all autoplay. Fixes the single-click-on-play
  ending up paused (unlock started audio, the click's own toggle paused it again).

## Follow-up 5 (2026-12-18): gesture resume restored (target-aware)

- The unlock resumes playback on the first gesture again, but skips the resume when
  `event.target.closest("#mini-player-play-pause")` matches: the play button's own
  click handler starts playback from the paused state, so an unlock resume on its
  pointerdown would flip state twice for that one click.
- Unlock stays once-per-load by design: after the first gesture, playback control
  belongs to the user (a later gesture must not yank music back after a pause).
- The `autoplay` attribute on `<audio>` was deliberately not added: it is subject to
  the identical autoplay policy as JS `play()` and would change nothing.

## Follow-up 6 (2026-12-18): autoplay attribute (user decision)

- `autoplay` added to `#mini-player-audio` per the user's explicit request. It is
  subject to the same autoplay policy as JS `play()` (harmless no-op in strict
  browsers); permissive browsers (Brave, per the user) get a declarative autoplay
  attempt. The JS fallback chain remains the cross-browser guarantee.
