# Spec: Countdown to next important Negruta day

Reported by user (2026-12-19). Part of epic #91. Depends on #92 (important
days data).

## Goal

A countdown to the next important day in the year (eg. Christmas), computed
from the important-days data created in #92.

## Requirements

- Determine the next upcoming important day relative to the current date
  (handles year rollover: when the last important day of the year passes, the
  countdown targets the same day next year).
- Display style/position: decide during investigate/plan (options: near the
  calendar section, or a small persistent widget). Keep it lightweight and
  consistent with existing page styling.
- Must work on mobile.

## Out of scope

- Countdown to non-important events (naps etc.), user-configurable targets.
