# Build: MP3 player crossfade (#89)

Single file changed: `js/mini-player.js` (rewritten playback core; playlist,
scrollbar overlay, marquee, video coordination and autoplay-unlock behavior
preserved).

## What was implemented

### Dual-deck A/B playback

- `createDeck(audioEl)` wraps an `<audio>` element as `{ audio, gain }` and binds
  timeupdate/play/pause/ended/error handlers that route through deck-aware functions.
- Deck A is the existing `#mini-player-audio`; deck B is created off-DOM
  (`document.createElement("audio")`, `preload="auto"`) - no HTML changes.
- `miniPlayerActiveDeck` / `miniPlayerStandbyDeck` swap in `finishFade()`.

### Equal-power crossfade engine

- `MINI_PLAYER_CROSSFADE_MS = 10000`, `MINI_PLAYER_MANUAL_FADE_MS = 400`.
- `beginFade`/`stepFade` (rAF): outgoing gain `cos(t*PI/2)`, incoming `sin(t*PI/2)`.
- Effective element volume = `miniPlayerUserVolume * deck.gain` (`applyDeckVolume`),
  so fade animation never fights the user volume slider/wheel; all volume paths
  (slider input, wheel, fade) route through `setMiniPlayerUserVolume`/`applyDeckVolume`.
- Mute applies to both decks (`setMiniPlayerMuted`).
- Fade window opens in the active deck's `timeupdate` when <= 10s remain; the next
  track is loaded onto the standby deck (src set resets its position to 0) and
  started at gain 0, so overlap is exactly the fade duration.
- `cancelFade` restores gains; used by pause (button + video coordination) and
  standby load errors.

### Shuffle queue (replaces roll-a-random)

- `rebuildQueue()`: Fisher-Yates permutation when shuffle is on, identity order
  when off. Toggling shuffle rebuilds with the current track pinned at the pointer.
- `playQueuePos(newPos)`: moves the pointer with wraparound both ways and plays the
  track - quick 400ms fade while playing, hard load when paused (old behavior).
  Next/prev buttons and playlist clicks all go through it, so playlist clicks also
  re-anchor the pointer (next/prev stay coherent).
- `pickShuffleIndex()` deleted; no-immediate-repeat is inherent to the permutation.

### Track 0 BGM loop removed

- The `miniPlayerAudio.loop = index === 0` special case is gone; track 0 ends once
  and the playlist continues (per spec, behavior change agreed with user).

### Fallbacks

- `onDeckEnded` on the active deck with no fade in flight (seeked to end, unknown
  duration, standby error): hard-cut queue advance, same as pre-#89.
- Standby `error`: fade cancelled, current track keeps playing; the ended fallback
  then skips past the bad track.

## Verification of mechanics by reading

- Seek bar/timeupdate bound per-deck, guarded by `deck === miniPlayerActiveDeck`.
- Play/pause icon reads the active deck; deck swap updates it.
- Video coordination pauses both decks and cancels fades; resume plays the active deck.
- Gesture unlock unchanged apart from routing mute through both decks.
