# 04-verify — #80: Cat jokes placeholder section

- `npm run lint` (eslint): pass, no errors.
- `npm run format` (prettier): pass; index.html reported unchanged after my edits; unrelated prettier churn reverted (see 03-build.md).
- Line endings: index.html and style.css remain LF.
- Markup: new section uses the project's void-html style (`<img ...>` without self-closing slash); ids unique (`cat-jokes`); side panel anchor matches the section id.
- Responsive: image is a single image on all breakpoints, `width: 100%; max-width: 600px; height: auto` — scales down on mobile without cropping (square 1254x1254 source).
- Theme: card uses `var(--card-bg)` / `var(--accent)` so dark and light themes work.
- Assets: `assets/images/joke_cats.jpeg` present (1254x1254) and committed with the change.
- Playwright UI test: not run (per AGENTS.md 5.2, only when asked).
