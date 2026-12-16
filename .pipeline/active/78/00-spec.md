# 00-spec — #78: Cat jokes section (Pawnny Cat Jokes)

Reported by user (2026-12-16).

## Feature

Add a "Cat Jokes" section to index.html after the Top Cat News section, using the user-provided "Pawnny Cat Jokes" photo (3 cats on a stage with speech bubbles).

## Confirmed decisions (2026-12-16, user Q&A)

- Joke list: 20-30 short jokes compiled via offline AI model (#79); data structure must allow adding internet-sourced jokes later.
- Joke mapping: one shared joke pool — any cat can tell any joke (#81).
- Sound: one meow file per cat, stored in assets/audio/meow_sounds/ (#81).
- Mobile: keep the section as one image, scaled down on small screens (no splitting/stacking).

## Sub-issues

- #79 — Compile 20-30 short cat jokes via offline AI model; extensible structure for future internet-sourced jokes.
- #80 — Placeholder section with the photo (assets/images/joke_cats.jpeg, added by user); single image on all breakpoints.
- #81 — Click mechanism: 3 clickable cat hotspots; click shows a random joke from the shared pool in that cat's speech bubble + plays that cat's meow sound.

## Dependencies / order

#79 and #80 are independent. #81 depends on both. Recommended order: #79 -> #80 -> #81.

## Acceptance criteria (draft)

- Section renders after the Top Cat News section on index.html.
- Clicking each cat shows a random joke in its bubble and plays that cat's meow sound.
- No repeated joke on consecutive clicks of the same cat (nice-to-have).
- Works on desktop and mobile; lint passes; no console errors.
