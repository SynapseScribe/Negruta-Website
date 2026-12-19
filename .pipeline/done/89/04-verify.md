# Verify: MP3 player crossfade (#89)

## Static checks (all green)

- `npm run lint` (eslint): clean, 0 errors 0 warnings.
- `node --check js/mini-player.js`: syntax OK.
- `npm run format` (prettier): ran; only side effect was adding a trailing
  newline to `.pipeline/done/87/06-summary.md` (formatter normalization, kept).
- Line endings: LF confirmed (0 CR characters in js/mini-player.js) per rule 3.1.
- Indentation: spaces only.

## Functional review (by code path)

- Seek bar + timeupdate bound per deck, guarded by `deck === miniPlayerActiveDeck`.
- Play/pause icon reads the active deck; updated on every deck swap.
- Volume: slider/wheel write `miniPlayerUserVolume`; effective element volume =
  userVolume \* fadeGain, clamped - fade never clobbers user volume; mute hits both decks.
- Pause (button or video coordination) pauses both decks and cancels any fade;
  resume restarts cleanly (fade window re-opens from timeupdate).
- Queue: Fisher-Yates shuffle permutation; next/prev wrap both ways; toggling
  shuffle re-permutes with the current track pinned; playlist clicks re-anchor
  the pointer. No back-to-back repeats possible.
- Track 0 loop special case removed: playlist continues past it.
- Fallbacks: ended-without-fade hard cut (seek-to-end, unknown duration, standby
  error); standby error cancels fade, current track keeps playing.
- No HTML/CSS changes; no new dependencies; mobile uses the identical code path
  (standby only starts while the active deck is already playing, so autoplay
  policy is satisfied post-unlock).

## Live browser test

Not run: per rule 5.2 playwright is used only when asked; the user approved the
change with "lookin crispy" without requesting a live test. The jukebox UI is
unchanged, so no responsive/link/image regressions are possible.
