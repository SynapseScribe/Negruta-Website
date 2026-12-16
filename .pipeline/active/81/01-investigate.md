# 01-investigate — #81: Random joke speech bubble + meow sound when clicking each cat

## Affected files

- `index.html`
  - Cat jokes section at lines 291-296: `<section class="cat-jokes" id="cat-jokes">` currently contains only the `<img>`. Needs a positioning wrapper plus 3 hotspot buttons and 3 bubble overlay divs.
  - Script tags at lines 408-420: add `<script src="js/cat-jokes.js">`.
- `style.css`
  - `.cat-jokes` / `.cat-jokes img` rules at lines 290-307; new stage/hotspot/bubble rules go right after `.cat-jokes img`.
- `js/cat-jokes.js` — **create**: fetch joke pool, wire click handlers, play meow per cat.

## Assets

- Joke pool: `assets/lists/cat-jokes.json` — 29 jokes, schema `{id,text,source,added}` (#79). Fetched client-side, same pattern as `js/translator.js` fetching `meow-sounds.json`.
- Meow files: `assets/audio/meow_sounds/` — 26 tracked mp3s (listed in `assets/lists/meow-sounds.json`). Pick 3 distinct files, one per cat (user decision: one file per cat):
  - orange (left): `dragon-studio-cartoon-kitten-meow-487668.mp3` (cute kitten)
  - white (middle): `dragon-studio-cartoon-cat-meow-487661.mp3` (cartoon cat)
  - gray (right): `freesound_community-angry-cat-meow-82091.mp3` (grumpy cat, matches its unimpressed face)
- Photo: `assets/images/joke_cats.jpeg` — square 1254x1254; three cats with empty white speech-bubble ovals baked in (left orange, middle white, right gray).

## Findings

- The drawn empty ovals are the natural place for the joke text: overlay transparent HTML divs on them; text scales with the image via container query units (`container-type: inline-size` on the stage, `cqw` font-size) so the layout ratio is identical at every viewport (image max-width 600px on desktop, viewport-bound on mobile).
- Hotspots: transparent `<button>` overlays (keyboard accessible, `:focus-visible` outline) covering each cat + its oval; `pointer-events: none` on bubble overlays so clicks reach the hotspot.
- Audio pattern precedent: `js/game.js` `meow()` clones pooled `Audio` nodes for overlapping playback; `js/translator.js` uses `new Audio(src)` + `.play().catch()`. A fresh `new Audio()` per click is fine here (click-rate bound, no hot path).
- Name-collision risk: classic scripts share global scope (`js/game.js` already declares top-level `meowSounds`); new file uses unique top-level names (`catJokePool`, `lastJokeIdByCat`, `initCatJokes`).
- No-repeat nice-to-have (spec acceptance): pick the next joke with an offset rotation so consecutive clicks on the same cat never repeat (`(last + 1 + rand(n-1)) % n`).
- Browser compatibility: container query units (`cqw`) are baseline since 2023 (Chrome 105+, Safari 16+, Firefox 110+). Provide a `rem` fallback declaration before the `cqw` one for older engines.
- Responsive: all overlay geometry in `%` of the square stage → identical proportions at every breakpoint; no new media queries needed.
- Accessibility: hotspot buttons get descriptive `aria-label`s; bubble divs get `role="status"` (implicit `aria-live="polite"`) so screen readers announce the joke.
