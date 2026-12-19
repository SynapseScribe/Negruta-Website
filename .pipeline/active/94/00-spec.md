# Spec: Calendar page integration - placeholder after Christmas Special + mobile

Reported by user (2026-12-19). Part of epic #91. Depends on #93 (component).

## Goal

Place the calendar on the main page and make it work on mobile.

## Requirements

1. **Placeholder section** on the page, positioned **after the Christmas
   Special section** (follow the same section pattern used by the cat jokes /
   Christmas sections in `index.html` + `style.css`).
2. Then **create and add the full calendar** (#93) into that section.
3. **Must work on mobile**: responsive layout, touch-friendly month
   navigation (swipe or tap), day grid readable on small screens (consider
   horizontal scroll or a condensed day view on narrow viewports - decide in
   plan).

## Verify

- Lint clean, responsive breakpoints checked, no broken layout on mobile
  widths, section ordering correct relative to the Christmas Special section.
