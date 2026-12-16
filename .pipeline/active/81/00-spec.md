# 00-spec — #81: Random joke speech bubble + meow sound when clicking each cat

Reported by user (2026-12-16). Parent: #78.

## Scope

- 3 clickable hotspots over the photo, one per cat.
- Clicking a cat shows a random joke from the shared pool (from #79) in its speech bubble above its head.
- Clicking a cat also plays that cat's meow sound from assets/audio/meow_sounds/ (one file per cat, per user decision). The folder already contains ~26 tracked mp3 meow files — pick 3 (one per cat) when implementing.
- Shared joke pool: any cat can tell any joke.

## Dependencies

- #79 (joke data) and #80 (section + photo markup) must exist first.
