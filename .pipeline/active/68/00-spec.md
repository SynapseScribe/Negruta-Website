# #68 — [Pipeline][FEATURE] Black cat with red hat scratching Christmas tree GIF

## Goal

Festive animated GIF of a black cat wearing a red hat scratching/scratching-at a Christmas tree.

## Asset Source

- **Generate with AI tools** (generate_image / generate_video available in this environment) — user confirmed.
- Fallback: if generation quality is poor, source an appropriate GIF and credit it.

## Placement

- TBD at plan stage — proposed: festive spot on the homepage (e.g., near hero/logo area) or as part of a holiday section. Confirm with user during plan.

## Behavior

- Looping animation, autoplay (muted GIF loops natively).
- Sized responsively so it doesn't break mobile layouts.
- Respect `prefers-reduced-motion`: consider a static poster frame fallback.

## Edge Cases

- GIF file size kept reasonable (compress/resize before committing).
- Alt text for accessibility.
- Works in both light and dark themes.

## Decisions (from user)

- Generate the asset with AI tools.
