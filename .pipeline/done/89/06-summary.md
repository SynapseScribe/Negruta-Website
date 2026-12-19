# Summary: MP3 player crossfade (#89)

Shipped on PR #90, merged to master.

## Delivered

- 10s equal-power crossfade (cos/sin) between playlist tracks via dual A/B
  `<audio>` decks; deck B created off-DOM (no HTML/CSS changes).
- Shuffle queue: full Fisher-Yates permutation at page load; next/prev walk it
  with wraparound both ways (previous is a genuine previous song; no back-to-back
  repeats); toggling shuffle re-permutes with the current track pinned.
- Track 0 BGM no longer loops forever - the playlist continues past it.
- Manual next/prev: 400ms quick fade while playing, hard load when paused.
- Volume indirection (`userVolume * fadeGain`) so fades never fight the user's
  volume; mute applies to both decks; pause/video-coordination stop both decks.
- Fallbacks preserve the old hard-cut behavior (seek-to-end, unknown duration,
  standby load error).

## Verification

eslint clean, node --check OK, LF endings, prettier no-op on the changed file.
No live browser test (not requested per rule 5.2).

## Stage files

00-spec, 01-investigate, 02-plan, 03-build, 04-verify, 05-pr, 06-summary in `.pipeline/done/89/`.
