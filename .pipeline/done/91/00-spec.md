# Spec: Negruta "very important" calendar (epic)

Reported by user (2026-12-19).

## Feature

A "very important" calendar for Negruta, placed on the main page after the
Christmas Special section. It shows months of Negruta life (long naps, siestas,
snack breaks, meeting the alpacas, surprise events), themed backgrounds per
month, emoji-marked important days, and a countdown to the next important day.

## Sub-issues (execution order)

1. #92 - Calendar events data: surprise events list + important days with emojis (data layer)
2. #93 - Calendar component: themed month grid, 4x6 hour rows, month carousel navigation (view layer)
3. #94 - Calendar page integration: placeholder after Christmas Special section + mobile support
4. #95 - Countdown to next important Negruta day

Dependencies: #92 first (data feeds the component); #93 needs #92; #94 needs #93;
#95 needs the important-days data from #92.

## Key design question (answered)

> Would it be possible to go ad infinitum?

Yes. Events are generated lazily per month, once generated they are cached
(e.g. `localStorage` or an in-memory map keyed by `YYYY-MM`) so going back and
forth stays consistent. A seeded PRNG keyed by the month string is the cleanest
approach: generation is deterministic, so even without storage any month renders
identically, and the cache is only needed to honor hand-curated/surprise events.

## Pipeline notes

- Epic tracked here; sub-issue stage files live in `.pipeline/active/<#>/`.
- Per pipeline rule: split into sub-issues because the work breaks into
  genuinely independent, individually verifiable pieces (4 total).
