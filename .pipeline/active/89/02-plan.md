# Plan: MP3 player crossfade (#89)

Single file: `js/mini-player.js`. No HTML/CSS/JSON changes.

## 1. Constants

- `CROSSFADE_MS = 10000` (track-to-track auto-advance fade).
- `MANUAL_FADE_MS = 400` (quick fade for manual next/prev clicks).

## 2. Deck model (A/B)

- Keep the existing `#mini-player-audio` as deck A; create deck B via `new Audio()`
  (off-DOM, `preload="auto"`).
- State: `activeDeck` / `standbyDeck` references; each deck carries `{audio}` only.
- `miniPlayerUserVolume` (0..1) becomes the single source of truth for volume; helper
  `applyDeckVolume(deck, gain)` sets `deck.audio.volume = miniPlayerUserVolume * gain`
  (gain is 1 outside fades). Volume input + wheel handlers update `miniPlayerUserVolume`
  and re-apply to the active deck (and standby if mid-fade).
- Mute toggle sets `muted` on BOTH decks; `volumechange` icon sync listens on the
  active deck only.
- UI listeners (play/pause icon, seek `timeupdate`) attach to whichever deck is active:
  re-bind via `bindDeckEvents(deck)` on every deck swap.

## 3. Shuffle queue (replaces pickShuffleIndex rolls)

- `miniPlayerQueue`: array of track indices; `miniPlayerQueuePos`: pointer.
- Shuffle ON: Fisher-Yates permutation of all indices at init; when toggled on
  mid-playback, rebuild the permutation with the current track pinned at the pointer.
- Shuffle OFF: queue = [0..n-1] identity, same pointer mechanics.
- `nextTrackIndex()` = queue[(pos+1) % n] (wraps; previous at slot 0 wraps to last).
- `prevTrackIndex()` = queue[(pos-1+n) % n].
- `advanceQueue(delta)` moves the pointer; replaces the roll-a-random handlers.

## 4. Crossfade engine

- Active deck `timeupdate`: if `duration - currentTime <= CROSSFADE_MS/1000` and the
  upcoming track is not yet loaded on the standby deck, load standby (`src` = next track)
  and start it at gain 0 once the window opens (t = fade start).
- rAF fade loop over `CROSSFADE_MS`: outgoing gain `cos(t*PI/2)`, incoming `sin(t*PI/2)`
  (equal power). At completion: swap active/standby, reset outgoing (pause, gain 1,
  src cleared to stop buffering), update UI + playlist highlight + last-played memory.
- Short-track clamp: fade never starts before t=0 of the available time; if the track is
  shorter than the fade, fade length = min(fade, remaining).
- Manual next/prev: jump pointer, quick `MANUAL_FADE_MS` fade (same equal-power curve)
  if the target track is preloaded/ready; otherwise load + quick fade.
- Standby `error`: log, keep current track, skip queue advance (hard-cut fallback:
  load the track after it on the active deck when `ended` fires - existing behavior).
- Track 0 loop line removed (spec: BGM ends once, playlist continues).

## 5. Video coordination

- `onVideoStart()` pauses BOTH decks and cancels any in-flight fade (freeze state so
  resume continues cleanly: simplest correct behavior - cancel fade, keep active deck,
  clear standby).
- `onVideoStop()` resumes the active deck as today.

## Visual impact

None: jukebox UI, playlist highlighting, marquee, scrollbar overlay unchanged.

## Mobile

Identical code path; two streaming `<audio>` elements is negligible. iOS Safari requires
user activation for the second element's `play()` - satisfied because the standby only
starts while the active deck is already playing (post-unlock).
