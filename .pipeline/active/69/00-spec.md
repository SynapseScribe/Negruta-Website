# #69 — [Pipeline][FEATURE] Christmas songs playlist

## Goal

Festive Christmas music playlist on the site.

## Form (user decision)

- **Embedded player section**: a new section/page with an embedded player for Christmas songs.
- Player provider TBD at plan stage (YouTube playlist embed vs Spotify embed) — decide which source playlist to use.

## Scope & Behavior

- Where the section lives (new page vs appended to homepage) — decide at plan stage.
- Embed must be responsive on mobile/desktop.
- No autoplay surprises: browsers block autoplay with sound; user starts playback via the embed's own controls.

## Edge Cases

- Embed privacy/consent considerations (YouTube/Spotify iframes).
- Fallback link for users with iframes blocked.
- Keep site aesthetic consistent with existing styling/theme toggle.

## Decisions (from user)

- Embedded player section.
- **Provider**: YouTube via `youtube-nocookie.com` (privacy-enhanced mode, no Google account tracking).
- **Placement**: its own section in `index.html`, after the "Why we love Negruta" (`.about`, id `negruta`) section and before the photos carousel (`.carousel`, id `negruta-carousel`).
- **Playlist UI**: visible on desktop only. On mobile (< 768px) the embed shows a plain player without the playlist panel (embed URL without `list=` on mobile, set via JS matchMedia).
- Player responsive (aspect-ratio 16:9 wrapper), no autoplay, fallback link to the playlist on YouTube for users with iframes blocked.
