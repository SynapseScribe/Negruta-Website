# Investigate: MP3 player crossfade (#89)

## Current playback architecture (js/mini-player.js)

- Single `<audio id="mini-player-audio">` element defined in `index.html` (~line 513),
  referenced at module top. Track change = swap `.src` in `loadMiniPlayerTrack()` (line ~267).
- Track 0 is the site BGM: `miniPlayerAudio.loop = index === 0` (line ~275) - native loop,
  no `ended` event, no JS hook at the loop boundary. Spec removes this (track 0 becomes
  a normal member), which unifies every transition onto one code path.
- Auto-advance: `ended` listener (line ~432) picks next via shuffle or +1.
- Manual prev/next (lines ~417-428): shuffle => `pickShuffleIndex()` (roll a random index,
  no immediate repeat); sequential => +/-1. Spec replaces rolls with a queue permutation.
- Shuffle toggle button only flips `miniPlayerShuffleEnabled`.
- Volume: `miniPlayerVolumeInput` + wheel handlers set `miniPlayerAudio.volume` directly.
  CONFLICT with crossfade: fade animation must not fight the user volume. Fix: keep a
  `miniPlayerUserVolume` variable as the source of truth; effective element volume =
  userVolume \* fadeGain. All volume setters route through one helper.
- Mute button toggles `miniPlayerAudio.muted` - with two decks, mute must apply to both.
- UI state (play/pause icon, seek bar, timeupdate) is bound to the single element; with
  two decks these listeners must follow whichever deck is audible ("active deck").
- Video coordination: `onVideoStart()` pauses the music; must pause/cancel BOTH decks and
  abort any in-flight fade.
- Autoplay policy: gesture unlock starts the main deck; once playback is unlocked, playing
  the standby deck is allowed (user activation is sticky per page).
- No CSS/HTML changes needed: the second deck is created in JS (`new Audio()`), never
  attached to the DOM (audio elements play fine off-DOM), no visual impact, responsive
  impact none (fixed-position jukebox unchanged).
- Browser compatibility: `HTMLAudioElement.volume` + `requestAnimationFrame` + Web
  Audio-free design = works in all current browsers (Chrome/Firefox/Safari, desktop+mobile).
  No MediaElement/WebAudio decode needed; MP3 streaming handled natively by both decks.

## Playlist data

- `assets/audio/playlist/playlist.json`: [{artist, title, src}]; unchanged by this feature.
- Other audio (meow SFX in game.js/cat-jokes.js/translator.js) is per-click sound, unrelated.

## Risks

- Fade vs user volume/mute conflicts (solved by userVolume indirection).
- Standby deck error (bad file): fall back to a hard cut/skip with the existing error handler.
- Tracks shorter than 10s: clamp - start fade as late as possible / skip fade.
- Seek drag during a fade: seek acts on the active deck; fade continues on schedule.
