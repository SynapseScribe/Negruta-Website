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

## Result

PASS. The feature works as specified: seek bar + prev / play-pause / next buttons + hover-revealed vertical volume slider + playlist toggle, bottom-right, clear of the scrollbar, 80% deep-dark transparency, sticks on scroll, and the playlist appears above the seek bar in a matching transparent panel. Follow-up additions (hover-revealed playlist, always-visible now-playing line) verified as above.
