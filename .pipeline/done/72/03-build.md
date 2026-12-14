# Stage 3 — Build (Issue #72)

## Changes

`index.html` — Quick Links side panel `<ul>`: inserted two entries in page-section order:

- `<li><a href="#christmas-videos">🎄 Christmas Special 🎄</a></li>` (after Hero)
- `<li><a href="#christmas-playlist">🎄 Christmas Bongo Cat 2023 🎄</a></li>` (after About Negruta)

No CSS/JS changes required for the feature itself (investigate stage confirmed panel is item-count agnostic and hidden on mobile). Drive-by during verify: `js/christmas-player.js:39` `new YT.Player` → `new window.YT.Player` (pre-existing `no-undef` lint error from #69; rule 7.11).

## Follow-up tweak (user feedback during testing)

- "Christmas Special" quick-link label updated to "🎄 Christmas Special 🎄" to match the Bongo Cat link style (commit on same branch/PR).

## Follow-up tweak 2 (side panel width, found during user testing)

- `style.css` `.side-panel`: fixed `width: 200px` → `width: max-content; max-width: min(90vw, 420px)` so the long 🎄 labels fit cleanly; capped so very long labels wrap instead of overflowing the viewport horizontally.

## Commit

- Branch: `pipeline/72-christmas-quicklinks`
- Commit message: `feat: add Christmas quick links to side panel menu (#72)`
