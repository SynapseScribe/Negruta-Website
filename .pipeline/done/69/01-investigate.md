# #69 — Investigate: Christmas songs playlist

## Existing patterns found

- Page sections in `index.html` are `<section class="..." id="...">` blocks styled in `style.css` with `--card-bg`, `border-radius: 15px`, `margin-top: 3rem` (e.g. `.about`, `.carousel`). The playlist section follows the same visual language.
- Theme system: `html[data-theme="light"]` overrides CSS custom properties, so `var(--card-bg)` / `var(--accent)` / `var(--text-secondary)` give correct contrast in both themes with zero extra rules.
- Script loading: plain `<script src>` tags at end of `<body>` (no modules/bundling) — new `js/christmas-player.js` appended after `js/game.js`.
- No existing iframe embeds on the site, so the embed wrapper (`.playlist-embed`) is new: relative wrapper + `aspect-ratio: 16/9` + absolutely positioned iframe is the standard responsive-embed pattern.

## Affected files

- `index.html` — new `<section class="christmas-playlist" id="christmas-playlist">` (after `.about`, before `.carousel`) + one `<script src="js/christmas-player.js">` tag.
- `style.css` — `.christmas-playlist`, `.playlist-embed`, `.playlist-fallback` rules appended at end.
- `js/christmas-player.js` — new file: mobile matchMedia swap of the embed `src` (with/without `list=` param).

## Browser compatibility

- `<iframe>` + `youtube-nocookie.com` embed: universal; `youtube-nocookie.com` is YouTube's privacy-enhanced mode (no tracking cookies until playback).
- `aspect-ratio` CSS property: supported in all modern browsers (Chrome 88+, Firefox 89+, Safari 15+); graceful degradation on ancient browsers (wrapper collapses, iframe still renders via absolute positioning fallback… actually without aspect-ratio the wrapper has zero height — mitigated by the iframe's own intrinsic sizing? No: kept simple, modern-browsers-only property is consistent with the rest of the site's CSS).
- `window.matchMedia` + `addEventListener("change")`: universal; guarded with `if (!window.matchMedia) return` for very old browsers.
- `loading="lazy"` on iframe: supported everywhere it matters; ignored harmlessly elsewhere.

## Responsive impact

- Wrapper is fluid width, fixed 16:9 ratio → scales from 320px phones to desktop with no layout shift.
- Mobile (< 768px): JS rewrites iframe `src` to the no-`list=` variant → YouTube shows a single-video player instead of the playlist panel, which is cramped on small screens. Swap happens on breakpoint cross, so rotating/resizing works live.
- `pointer-events` unaffected: iframe is interactive by design (user clicks play), but it sits in normal flow — no overlay, no z-index concerns, no scroll jank.
