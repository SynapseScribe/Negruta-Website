# Spec: Mini audio player (bottom-right, always visible)

## Overview

A compact mini audio player fixed at the bottom-right of the viewport that plays a
local playlist of MP3 tracks. It sticks in place while the page scrolls
(`position: fixed`), has an 80% opaque deep-dark translucent background, and must
never touch the scrollbar.

## Requirements (as requested by the user)

1. Controls:
   - Seek bar (progress display + scrub to any position)
   - Prev button
   - Play/pause button (toggles icon)
   - Next button
   - Volume bar: vertical orientation, shown on hover
   - Playlist button: toggles the song list
2. Playlist: list of songs in `artist - songName` format; appears above the seek
   bar when the playlist button is clicked; same 80% opaque deep-dark background.
3. Position: bottom-right of the viewport; `position: fixed` — must always stick
   upon scrolling ("always stick position upon scrolling").
4. Must not touch the scrollbar:
   - Desktop: the night-sky scrollbar overlay (js/scrollbar-cat.js) occupies
     `right: 0.5rem`, `width: 22px`, `z-index: 9999` (style.css ~line 1221).
     The player must sit fully to the left of it — right offset >=
     0.5rem + 22px + a small gap (e.g. `right: 2.5rem`).
   - Mobile (<= 768px): the overlay is `display: none` (style.css ~line 1325)
     and the native scrollbar is hidden via `scrollbar-width: none`, so there is
     no visible scrollbar to avoid; keep a small edge margin anyway.
5. Transparency: 80% opaque → background `rgba(26, 26, 46, 0.8)` (matches the
   site's `#1a1a2e` dark tone) on both the player bar and the playlist panel.
6. Compact on both mobile and desktop (confirmed with user): same small size on
   every viewport; no hide/expand variants.
7. Follow-up (same issue): hovering the player reveals the playlist without
   clicking the playlist button (hover-capable devices); the button remains the
   pin/toggle control for touch devices.
8. Follow-up: the currently playing song (`artist - title`) is always shown on
   the player in its own row above the controls, with a dimmed placeholder
   before the first track is loaded.

## Audio source (confirmed with user)

- New local playlist: MP3 files under `assets/audio/` (build-time decision:
  reuse the existing tracked audio folder; naming `artist - title.mp3`).
- Playlist metadata: `assets/lists/playlist.json` with entries
  `{ src, artist, title }`, displayed as `artist - title`. (Build-time decision:
  JSON file instead of a JS array, keeps track metadata out of code.)
- Browsers block autoplay with sound: the player starts paused; first playback
  requires a user gesture (play click or playlist item click).

## UI layout

Vertical stack, bottom-anchored (grows upward):

- Playlist panel (when open): scrollable list, entries `artist - songName`,
  active track highlighted.
- Seek bar row: horizontal range input spanning the player width.
- Controls row: prev | play/pause | next | playlist button.
- Volume bar: vertical range input at the player's right edge, shown on hover
  (desktop). Touch devices have no hover → decide: always visible or toggle via
  a speaker button (open question below).

## Implementation notes

- Use native `<input type="range">` for seek and volume (free accessibility,
  keyboard support, touch scrubbing).
- One `<audio>` element; swap `src` on track change; auto-advance on `ended`.
- Prev/next wrap around at both ends of the playlist.
- The scrollbar overlay is `pointer-events: none`, so it cannot block clicks;
  the "must not touch" requirement is visual non-overlap on desktop.
- `aria-label`s on all controls; playlist toggle uses `aria-expanded`.
- Respect `prefers-reduced-motion` (site-wide convention, see
  js/scrollbar-cat.js): no slide/fade animations when set.

## Files to modify/create

- Create: `js/mini-player.js` — player logic (playlist state, seek, prev/next,
  play/pause, volume, playlist toggle).
- Create: `assets/lists/playlist.json` — playlist metadata (`{ artist, title,
src }`); the MP3 tracks live in the existing `assets/audio/` folder.
- Modify: `index.html` — player markup + `<script src="js/mini-player.js">`.
- Modify: `style.css` — player + playlist panel styles; desktop right offset
  clearing the night scrollbar; compact mobile sizing.
- Modify: `.pipeline/issues.txt` — tracker line for #87 (added in this doc step).
- Possibly modify: `js/bgm.js` — only if the playlist should include or replace
  the existing BGM track (open question below).

## Open questions (resolve at build time)

1. ~~BGM coordination~~ — RESOLVED in follow-up 2: consolidated into one audio
   element; playlist track 0 doubles as the BGM (looped); js/bgm.js retired.
2. Volume bar on touch devices (no hover): always visible vs toggled by a
   speaker button.
3. Playlist metadata source: hard-coded JS array vs filename parsing vs a JSON
   manifest (cf. data/cat-news.json).
4. Should the player follow the site theme (light/dark toggle) or stay deep-dark
   always? Default per user wording: deep-dark always.

## Acceptance criteria

- [ ] Player visible bottom-right on mobile + desktop, compact on both, sticks
      in place on scroll (`position: fixed`).
- [ ] Seek bar scrubs; prev/next navigate with wrap-around; play/pause toggles;
      volume slider controls audio.
- [ ] Volume bar is vertical and appears on hover (desktop).
- [ ] Playlist button toggles the `artist - songName` list above the seek bar,
      on an 80% opaque deep-dark background.
- [ ] No visual overlap with the night-sky scrollbar on desktop.
- [ ] `npm run lint` passes; prettier-clean; responsive verified at the 768px
      breakpoint.

## Follow-up 2 (2026-12-18): BGM consolidation

9. BGM mirrors the player: when the site BGM starts, the player shows the started
   state (play button becomes pause, artist - title in the now line, seek bar works).
10. BGM starts on page load where the browser allows: audible attempt first, then a
    muted fallback (muted autoplay is generally allowed) unmuted on the first
    pointerdown/keydown. Hover/pointermove is NOT a user-activation gesture per spec,
    so it cannot unlock audible playback anywhere.
11. Consolidation: `js/bgm.js` and `#bgmAudio` are retired; playlist track 0 doubles
    as the BGM (same file), the single `#mini-player-audio` element is the only music
    element on the page; video coordination + `window.bgmVideoState` (used by
    `js/christmas-player.js`) live in `js/mini-player.js`; track 0 loops (BGM
    semantics), other tracks advance on `ended`.

## Follow-up 3 (2026-12-18): wheel volume

12. Scrolling the mouse wheel while hovering the volume bar increases/decreases the
    volume (~0.05 per mouse notch, magnitude-normalized for trackpads/line mode),
    clamped 0..1; the page must not scroll while the cursor is on the bar
    (`preventDefault`), but must scroll normally everywhere else.

## Follow-up 4 (2026-12-18): play-button double-toggle

13. The first pointerdown/keydown gesture only unmutes; it must not start
    playback. Previously the unlock also resumed playback, so a single click on
    the play button flipped state twice (unlock started audio, the click's own
    toggle paused it again), making the button appear dead. Starting playback
    stays under the explicit controls (play button / playlist entries), each of
    which is itself a valid user gesture.

## Follow-up 5 (2026-12-18): gesture resume restored (target-aware)

14. Any first pointerdown/keydown gesture starts playback again (interacting with
    the page must start the music), except when the gesture target is the
    play/pause button itself: that click's own toggle starts playback from the
    paused state, so resuming on its pointerdown would flip state twice.
    Note: the HTML `autoplay` attribute is not a bypass - browsers apply the
    same autoplay policy to it as to JS `play()`, so it adds nothing here.

## Follow-up 6 (2026-12-18): autoplay attribute (user decision)

15. The `autoplay` attribute is set on `#mini-player-audio` per the user's
    explicit request. It is subject to the same browser autoplay policy as JS
    `play()` (not a bypass); kept for permissive browsers (verified working in
    Brave) and for declarative semantics. The JS fallback chain (audible ->
    muted -> gesture) still covers stricter browsers.
