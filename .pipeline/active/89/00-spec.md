# Spec: MP3 player crossfade between playlist tracks

Issue: #89 - [Pipeline][FEATURE] MP3 player crossfade between playlist tracks

## Goal

Smoothly crossfade between playlist tracks in the mini player (#mini-player) instead
of the current hard cut on `ended`. Equal-power (constant perceived loudness) fade.

## Agreed behavior

- **Duration:** 10 seconds, hardcoded constant (`CROSSFADE_MS`) in `js/mini-player.js`.
- **Curve:** equal power - outgoing gain `cos(t * PI/2)`, incoming gain `sin(t * PI/2)`
  where `t` is fade progress in [0, 1]. Constant perceived loudness, negligible CPU cost
  (a few volume writes per rAF frame).
- **Track 0 no longer loops forever.** Remove the `miniPlayerAudio.loop` special case;
  track 0 becomes a normal playlist member. Every transition (including leaving track 0)
  goes through the same crossfade path. NOTE: behavior change vs today - the site BGM
  currently repeats indefinitely; after this change it ends once and the playlist continues.
- **Shuffle queue (replaces roll-a-random):** with shuffle ON, a random permutation of
  all track indices is generated at page load (and when the shuffle toggle is switched
  on mid-playback, with the currently-playing track pinned at the queue pointer).
  `next` walks the queue forward, `previous` walks it backward - a genuine "previous
  song". No-immediate-repeat is inherent (permutation); pressing previous at the first
  slot wraps to the last slot. Sequential mode (shuffle OFF) uses the same pointer
  mechanics over the natural order [0, 1, 2, ...].
- **Auto-advance (`ended`):** full 10s crossfade into `queue[position + 1]`; the next
  track is known from the start, so it is preloaded into the hidden "B" deck ~10s
  before the current one ends.
- **Manual next/prev:** quick fade (~0.3-0.5s) into the adjacent queue entry, in both
  shuffle and sequential modes.
- **Curve for manual cuts:** short fade (0.3-0.5s) to avoid click artifacts, not a full 10s.

## Scope

- `js/mini-player.js` only. No new UI/controls, no playlist JSON changes, no HTML changes
  (the B deck `<audio>` element is created in JS and kept off-DOM or hidden).

## Constraints / considerations

- Mobile: same behavior; two concurrent `<audio>` elements is well within device capability.
- Autoplay policy: both decks must respect the existing gesture-unlock flow; the B deck
  should only start when the A deck is audible (never trigger an unmuted autoplay attempt
  on its own).
- Shuffle queue state is per page load (not persisted); `pickShuffleIndex()` and the
  roll-a-random next/prev handlers are replaced by the queue.
- Edge cases: tracks shorter than the crossfade duration (clamp/skip fade), playlist of
  one track, `error` event handling for the B deck, seek bar must follow whichever deck
  is audible.
- Video coordination (pause music when a video plays) should pause/fade both decks.
- Line endings stay LF; indentation with spaces.
