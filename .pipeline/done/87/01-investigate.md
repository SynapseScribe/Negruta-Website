# Investigation: Mini audio player (#87)

## Current State

- The bottom-right corner is free except for the night-sky scrollbar overlay
  (`.night-scrollbar`: fixed, `right: 0.5rem`, width 22px, z-index 9999,
  `pointer-events: none`; hidden at <= 768px). The player needs
  `right: 2.5rem` (40px) on desktop to clear the overlay (0.5rem + 22px = 30px);
  on mobile the overlay is hidden, so a smaller margin suffices.
- z-index landscape: theme toggle 1001, side panel 1002, cat-fact bubble 9999,
  falling treats 9998, snowfall 9997, scratch canvas 10000, night scrollbar 9999. The player at 1003 sits above the side-panel cluster and below the
  ambient full-screen overlays (treats/snow pass over it, same as they do over
  the side panel).
- BGM (js/bgm.js) autoplays on load and pauses while videos play; it exposes
  `window.bgmVideoState(isPlaying)` (used by js/christmas-player.js). The mini
  player reuses this hook: playing -> `bgmVideoState(true)` pauses the BGM,
  paused -> `bgmVideoState(false)` resumes it. bgm.js's document-level
  play/pause/ended listeners filter on `HTMLVideoElement`, so the player's
  `<audio>` element cannot double-count.
- List convention: `assets/lists/*.json` fetched at runtime (meow-sounds.json
  via translator.js, cat-jokes.json via cat-jokes.js). The playlist manifest
  follows this pattern: `assets/lists/playlist.json`.
- Theme: `:root` variables; `--accent` (#d4af37 gold) is unchanged in both
  themes. Per spec the player is always deep dark -> hardcode the panel
  `rgba(26, 26, 46, 0.8)` + light text, use `var(--accent)` for slider/active
  states.
- Existing audio: `assets/audio/Meo Cung Tình Iu - HaiSam x NGHI.mp3` (BGM) +
  `assets/audio/meow_sounds/` (SFX). Seed the playlist with the BGM track so the
  feature is immediately playable; future jukebox tracks go in the new
  `assets/audio/playlist/` folder.

## Technical Approach

### Vertical volume slider

- Native `<input type="range">` rotated -90deg inside a fixed-size wrapper
  (24x100 wrapper, 100x24 input, `translate(-50%, -50%) rotate(-90deg)`).
  Pure CSS transform = identical rendering on Chrome/Edge/Firefox (the site's
  stated goal, see js/scrollbar-cat.js comment); avoids the divergent
  `writing-mode` / `-webkit-appearance: slider-vertical` support story.
  Hit-testing and touch-drag on transformed elements are handled by browsers.
- The wrapper is an in-flow slot at the TOP of the player column; its height
  animates 0 -> 100px on `.mini-player:hover` / `:focus-within`. Because the
  stack is bottom-anchored (fixed bottom), expanding the slot grows the player
  upward only - the controls row never moves. Keyboard users reach the slider by
  tabbing (`:focus-within` expands it). Touch devices get sticky `:hover` after
  tap = tap-to-reveal.

### Seek bar

- Native horizontal `<input type="range">` (min 0, max 100, step 0.1),
  `accent-color: var(--accent)`. `timeupdate` drives the value; `input` seeks.
  Guard against non-finite/zero `duration` before metadata loads.

### BGM coordination

- Transition-guarded sync (only call `bgmVideoState` on playing <-> paused
  transitions; same idiom as christmas-player.js's `ytWasPlaying`). Counter-safe:
  bgm.js counts active videos, so a video playing + player playing stays correct.

### Playlist

- `assets/lists/playlist.json`: `[{ "artist", "title", "src" }]`, fetched async
  with try/catch (cat-jokes.js idiom). Entries render as
  `artist - title` buttons; active track gets `aria-current="true"` + gold.
- Fetch failure: console.error + disable transport controls (graceful).
- Autoplay policy: player starts paused; first playback requires a user gesture
  (play button or playlist click). No autoplay attempt on load.

## Browser Compatibility

- `input[type="range"]` + `accent-color`: Chrome 93+, Firefox 92+, Safari
  15.4+ - fine for the site's target browsers.
- Rotate wrapper: pure CSS transform, identical everywhere.
- `:hover` reveal: desktop mouse; touch gets sticky tap-reveal (acceptable).
- Media symbol glyphs (⏮ ▶ ⏸ ⏭ 🎶): verify rendering in the verify stage
  (Windows 11 + Firefox engine per AGENTS 5.2); swap glyphs if tofu appears.

## Responsive Considerations

- Desktop (> 768px): `right: 2.5rem` clears the 22px scrollbar overlay.
- Mobile (<= 768px): overlay hidden -> `right: 1rem`; width capped with
  `max-width: calc(100vw - 2rem)`.
- Compact on both, per user decision (same size everywhere; the side panel is
  hidden on mobile anyway, so the corner is completely free there).
