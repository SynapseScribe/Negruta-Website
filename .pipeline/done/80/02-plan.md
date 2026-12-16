# 02-plan — #80: Cat jokes placeholder section

## Changes

1. `index.html`
   - Insert after the `top-cat-news` section closing tag:
     `<section class="cat-jokes" id="cat-jokes">` containing a single `<img src="assets/images/joke_cats.jpeg">` with descriptive alt text. No `<h3>` (title is baked into the artwork). Void `<img>` written without self-closing slash to match prettier-plugin-void-html style used elsewhere.
   - Side panel Quick Links: add `<li><a href="#cat-jokes">Cat Jokes</a></li>` after the Top News entry.
2. `style.css`
   - Add `.cat-jokes` card rules mirroring `.about/.top-cat-news` (card-bg, accent border, 15px radius, 3rem top margin, theme transition) with centered text.
   - Add `.cat-jokes img` rules: `width: 100%; max-width: 600px; height: auto`, gold border, radius, box-shadow (mirrors `.image-container img`).
3. `assets/images/joke_cats.jpeg` — committed with the section work.

## Visual impact

- New card section between Top News and the game; works in dark and light themes via CSS variables.
- Mobile: image scales with viewport (single image on all breakpoints, per user decision). No new media queries.

## Sub-issues

None — single cohesive change; #81 (joke injection) is already tracked separately.
