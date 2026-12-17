# Plan: Night Sky Scrollbar with Black Cat

## Files to Modify

### 1. `style.css`

- Add `::-webkit-scrollbar` styling for the track (dark blue gradient with stars)
- Add `::-webkit-scrollbar-thumb` styling (glowing blue gradient)
- Add `scrollbar-color` and `scrollbar-width` for Firefox
- Add CSS for the cat overlay element (fixed position, right side)
- Add CSS animations for the sparkle trail effect
- Add media queries for mobile (hide or resize the cat)

### 2. `js/scrollbar-cat.js` (new file)

- Create the cat overlay element dynamically
- Track scroll position and update cat position
- Add sparkle trail animation (create/remove star elements as the cat moves)
- Handle resize events to reposition the cat

### 3. `index.html`

- Add `<script src="js/scrollbar-cat.js"></script>` before closing `</body>`

## Implementation Details

### Scrollbar CSS

```css
/* WebKit scrollbar */
::-webkit-scrollbar {
  width: 14px;
}
::-webkit-scrollbar-track {
  background: linear-gradient(to bottom, #0a0a2e, #1a1a4e, #0a0a2e);
  /* Add star pattern with radial gradients */
}
::-webkit-scrollbar-thumb {
  background: linear-gradient(to bottom, #4488ff, #88bbff, #4488ff);
  border-radius: 7px;
}

/* Firefox */
html {
  scrollbar-color: #4488ff #0a0a2e;
  scrollbar-width: thin;
}
```

### Cat Sprite SVG

- Create a simple black cat silhouette SVG (inline or data URI)
- The cat should be recognizable at small sizes (20-30px)

### Cat Positioning

- Fixed position on the right edge of the viewport
- Y position calculated from scroll progress: `scrollY / (document.body.scrollHeight - window.innerHeight)`
- The cat should be visible and animated as the user scrolls

### Sparkle Trail

- Create small star elements that spawn behind the cat as it moves
- Use CSS animations to fade out and remove the stars
- Limit the number of active sparkles to avoid performance issues

## Visual Design

- Track: Deep navy blue (#0a0a2e) to medium blue (#1a1a4e) gradient
- Stars: Small white dots scattered on the track using `background-image: radial-gradient(...)`
- Thumb: Glowing blue gradient (#4488ff to #88bbff)
- Cat: Black silhouette with white star sparkles trailing behind
- Moon: Yellow crescent moon decoration (can be added as a pseudo-element or background image on the track)
