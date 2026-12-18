# 04 - Verify (#87 mini audio player)

## Gate checks

- `npm run lint` -> pass, 0 errors / 0 warnings (html-validate, eslint, stylelint, markdownlint, prettier --check).
- `npm run format` -> run before lint; only intended files touched.
- `npx playwright test` -> skipped: this repo has no Playwright test suite (no playwright.config.\* and no tests dir). UI/UX verified manually with the installed `playwright` package using the Firefox engine, per AGENTS 5.2.
- `node --test tests/` -> skipped: no `tests/` directory exists.

## UI/UX verification (Firefox engine, local static server on http://127.0.0.1:8123)

Temporary Playwright script, desktop 1280x800 + mobile 375x667 contexts: **25/25 checks passed, 0 page errors.**

- Placement: player bottom-right; right edge clears the night-sky scrollbar overlay (player right 1240 vs overlay left 1250 on a 1280 viewport); no overlap with the side-panel trigger.
- Transparency: computed background `rgba(26, 26, 46, 0.8)` (80% opaque deep dark), confirmed visually - page content shows through the panel.
- Sticky: fixed position; bounding box unchanged after scrolling to bottom and back.
- Volume: slot collapses to 0 height, expands to 100px on hover / keyboard focus; slider is vertical (24x100 footprint via `rotate(-90deg)`); track clicks map correctly (top = loud 1.0, center 0.5, bottom = quiet 0).
- Playlist: hidden initially; toggle button shows/hides the list and flips `aria-expanded`; entries render as "artist - title" ("HaiSam x NGHI - Meo Cung Tình Iu"); the list sits above the seek/controls row on the same 80% panel background.
- Playback: playlist click starts audio (211s track loaded, duration read from metadata); play/pause icon flips; seek click scrubs to ~50%; volume click sets ~0.5.
- BGM coordination via `window.bgmVideoState`: BGM pauses while the mini player plays and resumes when it pauses.
- Mobile 375x667: player fits (x=39, width 320, 1rem right margin), night-sky scrollbar overlay hidden, playlist opens.

Console errors observed (6) are pre-existing YouTube iframe cross-origin `postMessage` noise on localhost origins, unrelated to this change. 0 uncaught page errors.

Screenshots (temp dir, not committed): `mini-player-87-desktop.png`, `mini-player-87-desktop-hover.png`, `mini-player-87-desktop-playlist.png`, `mini-player-87-mobile.png`.

One product bug found and fixed during verification: the volume `<input>` was missing its `class="mini-player-volume-input"` attribute, so the vertical-slider CSS never applied (Firefox rendered a default horizontal range). Class added; all volume checks then passed.

## Follow-up verification (hover-revealed playlist + always-visible now-playing line)

Temporary Playwright script (verify-87b.mjs, deleted after the run), desktop 1280x800 + mobile 375x667: **17/17 checks passed, 0 page errors.**

- Hovering the player reveals the playlist without clicking the playlist button; moving the mouse away hides it again (unpinned).
- Keyboard focus reveals it; blur hides it. Gated on `:has(:focus-visible)` rather than `:focus-within` so a mouse click on a control does not stick the list open (first verification pass caught this).
- Now-playing line visible on load ("no track playing"), shows "HaiSam x NGHI - Meo Cung Tình Iu" once playback starts and persists after pause.
- Playlist button still pins/unpins; player still sticks on scroll; mobile unchanged (button reveal, list hidden initially).

## Follow-up 2 verification (BGM consolidation)

Temporary Playwright script (verify-87c.mjs, deleted after the run), Firefox 1280x800: **13/13 checks passed, 0 page errors.**

- Exactly one `<audio>` element on the page (consolidation confirmed); `#bgmAudio` gone.
- Now-playing line shows the BGM track ("HaiSam x NGHI - Meo Cung Tình Iu") from load; play button mirrors the audio state; track 0 loops.
- Seek bar scrubs the BGM track (midpoint within 1.5s).
- Video coordination: a probe `<video>` playing pauses the music and stopping it resumes (capture-phase delegation works).
- `window.bgmVideoState(true/false)` still pauses/resumes the single element (christmas-player hook intact).
- Autoplay policy: headless Firefox blocks audible autoplay, so the muted fallback engaged (audio playing muted on load = "started"), and a synthetic pointerdown unmuted it (before=true, after=false).

## Follow-up 3 verification (wheel volume)

Temporary Playwright script (verify-87d.mjs, deleted after the run), Firefox 1280x800: **8/8 checks passed, 0 page errors.**

- Wheel up on the hovered volume bar: 0.5 -> 0.55 (one notch = 0.05); the range thumb mirrors audio volume.
- Wheel down returns to 0.5; clamps at 0 and 1.
- `window.scrollY` unchanged while wheeling on the bar; wheel over the page body still scrolls (preventDefault scoped to the bar).

## Follow-up 4 verification (play-button double-toggle)

Temporary Playwright script (verify-87e.mjs, deleted after the run), Firefox 1280x800: **9/9 checks passed, 0 page errors.**

- Emulated the fully-blocked load (audio paused): a single click on the play button now ends up playing (before: paused - the unlock started playback and the click's own toggle paused it again); button shows the pause icon; audio unmuted.
- Toggle semantics intact: second click pauses, third click plays.
- A gesture off the controls (body click) no longer starts playback from a paused state.

## Follow-up 5 verification (gesture resume restored)

Temporary Playwright script (verify-87f.mjs, deleted after the run), Firefox 1280x800, three page sessions: **10/10 checks passed, 0 page errors.**

- S1 (first gesture = play-button click): single click ends up playing and unmuted; toggle semantics intact (pause/play/pause).
- S2 (first gesture = body click): interacting with the page starts playback and unmutes.
- S3 (first gesture = key press): interacting with the page starts playback.

## Follow-up 6 verification (autoplay attribute)

Temporary Playwright script (verify-87g.mjs, deleted after the run), Firefox 1280x800: **4/4 checks passed, 0 page errors.** The `autoplay` attribute is present on the element; load playback state and play-button behavior unchanged.

## Result

PASS. The feature works as specified: seek bar + prev / play-pause / next buttons + hover-revealed vertical volume slider + playlist toggle, bottom-right, clear of the scrollbar, 80% deep-dark transparency, sticks on scroll, and the playlist appears above the seek bar in a matching transparent panel. Follow-up additions (hover-revealed playlist, always-visible now-playing line) and follow-up 2 (single music element, BGM = playlist track 0, autoplay policy) verified as above.
