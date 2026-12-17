# Feature: Night Sky Scrollbar with Black Cat Nyan Cat Animation

## Summary

Replace the default browser scrollbar with a custom night sky themed scrollbar featuring a black cat that follows scroll position, inspired by Nyan Cat. The scrollbar should have a dark blue gradient background with stars, a crescent moon, and an animated black cat with sparkle trail.

## Visual Design

- **Track**: Dark blue gradient background (deep navy to darker blue) with scattered white star dots
- **Thumb**: Glowing blue gradient (lighter blue to white glow)
- **Cat**: Black cat sprite that follows scroll position (like a progress indicator), with a sparkle/trail effect behind it (Nyan Cat style)
- **Moon**: Yellow/golden crescent moon decoration somewhere on the scrollbar
- **Stars**: Small white star dots scattered throughout the track

## Animation Behavior

- The black cat moves up/down as the user scrolls, acting as a scroll progress indicator
- The cat should have a sparkle trail effect behind it (like Nyan Cat's rainbow trail, but with stars/sparkles in dark theme colors)
- The cat sprite should be visible and animate smoothly during scroll

## Scope

- Apply site-wide to all pages
- Replace the default browser scrollbar on all pages

## Technical Approach

- Use CSS `::-webkit-scrollbar` pseudo-elements for WebKit browsers (Chrome, Safari, Edge)
- For Firefox, use `scrollbar-color` and `scrollbar-width` properties (limited customization)
- The cat animation can be achieved with:
  - A fixed-position overlay element that tracks scroll position via JavaScript
  - CSS animations for the sparkle trail effect
  - The cat sprite as a background-image or inline SVG
- Scroll position tracking via `window.scrollY` and `scroll` event listener

## Files to Modify

- `style.css` - Add scrollbar styling and cat animation CSS
- `js/global.js` or new `js/scrollbar-cat.js` - Add JavaScript for scroll tracking and cat positioning
- `index.html` - Add the cat overlay element if needed

## Browser Compatibility

- WebKit browsers (Chrome, Safari, Edge): Full custom scrollbar with cat animation
- Firefox: Basic scrollbar coloring (limited by Firefox's scrollbar API)
- Mobile: Consider touch scrolling behavior
