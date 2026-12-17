# Investigation: Night Sky Scrollbar with Black Cat

## Current State

- No existing custom scrollbar styling in `style.css`
- The site uses a dark theme by default (`--bg: #1a1a1a`)
- There's already a snowfall effect system in `js/falling-effects.js` that could inspire the star animation approach
- The site has a cursor customization already (mouse emoji cursor)

## Technical Approach

### Scrollbar Styling (CSS)

- **WebKit browsers**: Use `::-webkit-scrollbar`, `::-webkit-scrollbar-track`, `::-webkit-scrollbar-thumb` pseudo-elements
- **Firefox**: Use `scrollbar-color` and `scrollbar-width` properties (limited - no custom images/sprites possible)
- The track will have a dark blue gradient with star-like dots using `background-image` with radial gradients or a repeating pattern
- The thumb will be a glowing blue gradient

### Black Cat Animation (JavaScript + CSS)

- Create a fixed-position overlay element on the right side of the viewport
- Track scroll position with `window.addEventListener('scroll', ...)`
- Position the cat sprite based on scroll progress (0% to 100%)
- The cat sprite will be an inline SVG or a data URI background image
- Sparkle trail effect using CSS animations with multiple pseudo-elements or animated spans

### Cat Sprite Design

- Black cat silhouette (like the image shows - a simple black cat shape)
- Can be created as an inline SVG for scalability
- The sparkle trail can be done with CSS keyframe animations on small star elements

## Browser Compatibility

- WebKit (Chrome, Safari, Edge): Full custom scrollbar
- Firefox: Basic scrollbar coloring only (Firefox doesn't support `::-webkit-scrollbar` pseudo-elements)
- Mobile: The scrollbar is typically hidden on mobile, so the cat overlay would need to be positioned differently or hidden

## Responsive Considerations

- The scrollbar width varies by browser and OS
- The cat overlay should be positioned at the right edge, aligned with the scrollbar
- On mobile, consider hiding the cat or making it smaller

---

## Round 2 (user feedback: header elements covered by scrollbar)

### Problem

The night-sky scrollbar DOM overlay (`.night-scrollbar`, fixed right edge,
22px wide, z-index 9999) covers the right-edge header elements:

- `.theme-toggle` (fixed, right: 5px, z-index 1001)
- `.side-panel-trigger` / paw (inside `.side-panel-container`, z-index 1002)
- `.side-panel` / Quick Links (slides in from the right edge)

### Findings

- `js/side-panel.js` positions elements only vertically (via `clientY`),
  so mirroring to the left edge needs no JS changes.
- `.side-panel-container` is hidden on mobile (<= 768px) via a media
  query; that behavior is unchanged by the mirror.
- Only `index.html` exists (single-page site), so one file set to change.
- The mirror affects: `.side-panel-container`, `.side-panel-trigger`,
  `.side-panel`, `.theme-toggle` in `style.css` only.
