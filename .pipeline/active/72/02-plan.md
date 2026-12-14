# Stage 2 — Plan (Issue #72)

## Files to change

| File         | Change                                                                                              |
| ------------ | --------------------------------------------------------------------------------------------------- |
| `index.html` | Insert 2 `<li><a>` entries in the side-panel Quick Links `<ul>` (after line 356 and after line 357) |

No changes to `style.css`, `js/side-panel.js`, or any other file.

## Exact edit

Insert into the `<ul>` (current order lines 356–363), producing:

1. `Hero` → `#hero` (existing)
2. **`🎄 Christmas Special 🎄` → `#christmas-videos`** (NEW)
3. `About Negruta` → `#negruta` (existing)
4. **`🎄 Christmas Bongo Cat 2023 🎄` → `#christmas-playlist`** (NEW)
5. `Carousel` → `#negruta-carousel` (existing)
6. `Negruta's Friends` → `#friends` (existing)
7. `Top News` → `#top-cat-news` (existing)
8. `Negruta's Adventures` → `#cat-game` (existing)
9. `Meow Translator` → `#meow-translator` (existing)
10. `Contact Us` → `#contact-form` (existing)

Menu order matches page section order (rule from spec).

## Visual impact

- Desktop: Quick Links panel gains two rows (panel is taller; JS clamps position to viewport automatically).
- Mobile (≤768px): no change — panel is hidden.

## Verification plan (stage 4)

1. `npm run lint`
2. `npm run format` (prettier) — confirm it doesn't reformat/mangle the file (backtick rule 9.6 applies to .md only; index.html should be stable)
3. HTML structural sanity check (balanced tags around the edit)
4. Confirm both anchors resolve (no duplicate ids)
