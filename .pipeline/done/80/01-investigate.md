# 01-investigate — #80: Cat jokes placeholder section

## Affected files

- `index.html`
  - Top Cat News section at lines 286-289 (`<section class="top-cat-news" id="top-cat-news">`). New section goes immediately after its closing tag, before `<section class="cat-game">`.
  - Side panel Quick Links nav at lines 383-396 lists every section; a link for the new section keeps the pattern.
- `style.css`
  - Card-section pattern: `.about, .top-cat-news` block (lines 254-262) — `var(--card-bg)` background, `var(--accent)` border, 15px radius, 3rem top margin, theme transition.
  - Image pattern: `.image-container img` (lines 145-153) — gold 2px border, 15px radius, box-shadow.
  - Responsive block at line 852 (`@media (max-width: 768px)`).

## Asset

- `assets/images/joke_cats.jpeg` — 1254x1254 (square), untracked, to be committed with this work. Shows "PAWNNY CAT JOKES" title baked into the artwork plus three cats with empty speech bubbles on a stage.

## Findings

- The artwork already contains the section title, so a separate `<h3>` heading would duplicate it visually; the section relies on the image title + descriptive `alt` text for accessibility.
- Square image: no cropping needed; `width: 100%; height: auto` scales it down on mobile naturally (single image on all breakpoints per user decision — no media query required).
- No JS needed for this issue; joke text injection into the bubbles is #81.
- Browser compatibility: only baseline CSS (border-radius, box-shadow, CSS variables) — no compat concerns.
