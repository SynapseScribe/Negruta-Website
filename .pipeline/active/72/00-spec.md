# Issue #72 — Quick links menu sections: Christmas Special carousel + Bongo Cat 2023 videos

## Request

Add two new entries to the Quick Links menu (the `.side-panel` that slides in from the right) in `index.html`:

1. **Christmas Special** — anchors to the existing `#christmas-videos` section (ComfyUI-generated Christmas video carousel, added via #68)
2. **🎄 Christmas Bongo Cat 2023 🎄** — anchors to the existing `#christmas-playlist` section (YouTube playlist embed, added via #69)

## Decisions (confirmed with user)

- Both entries are internal anchor links (native `#id` hrefs) — no external links, no new-tab behavior
- Quick Links order must match the order of the actual sections on the page

## Final menu order

| #   | Label                          | Target                | Status   |
| --- | ------------------------------ | --------------------- | -------- |
| 1   | Hero                           | `#hero`               | existing |
| 2   | Christmas Special              | `#christmas-videos`   | **NEW**  |
| 3   | About Negruta                  | `#negruta`            | existing |
| 4   | 🎄 Christmas Bongo Cat 2023 🎄 | `#christmas-playlist` | **NEW**  |
| 5   | Carousel                       | `#negruta-carousel`   | existing |
| 6   | Negruta's Friends              | `#friends`            | existing |
| 7   | Top News                       | `#top-cat-news`       | existing |
| 8   | Negruta's Adventures           | `#cat-game`           | existing |
| 9   | Meow Translator                | `#meow-translator`    | existing |
| 10  | Contact Us                     | `#contact-form`       | existing |

## Scope

- `index.html` only: add two `<li><a>` entries inside the `<ul>` of `<aside class="side-panel">` (~lines 355–364)
- No CSS/JS changes needed — `side-panel.js` only toggles panel visibility; anchor navigation is native browser behavior
- Both target sections already exist on the page, so no new sections are created

## Edge cases

- Anchor scroll behavior matches existing entries (no smooth-scroll JS involved)
- Mobile: side panel behavior unchanged; links work identically
- No duplicate-id or broken-link risk (targets verified present)
