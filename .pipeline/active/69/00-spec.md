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
