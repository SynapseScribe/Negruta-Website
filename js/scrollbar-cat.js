(() => {
  "use strict";

  // Night sky scrollbar with black cat (#85). The shared overlay widget
  // (js/night-scrollbar.js) builds the starry track, crescent moon, thumb
  // and cat, and handles all interaction (click-to-jump, drag). This file
  // only adds the Nyan-Cat style sparkle trail while the page scrolls.

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let cat = null;
  const sparkles = [];
  const MAX_SPARKLES = 20;

  function spawnSparkle() {
    if (reduceMotion || !cat) return;
    if (sparkles.length >= MAX_SPARKLES) return;

    const sparkle = document.createElement("div");
    sparkle.className = "sparkle";

    const rect = cat.getBoundingClientRect();
    sparkle.style.left = `${rect.left - 4 - Math.random() * 14}px`;
    sparkle.style.top = `${
      rect.top + rect.height / 2 - 3 + (Math.random() - 0.5) * 16
    }px`;

    document.body.appendChild(sparkle);
    sparkles.push(sparkle);

    sparkle.addEventListener("animationend", () => {
      sparkle.remove();
      const idx = sparkles.indexOf(sparkle);
      if (idx > -1) sparkles.splice(idx, 1);
    });
  }

  let sparkleThrottle = 0;

  function onScroll() {
    // Sparkle trail while scrolling (throttled).
    const now = Date.now();
    if (now - sparkleThrottle > 80) {
      spawnSparkle();
      sparkleThrottle = now;
    }
  }

  function init() {
    const scrollbar = window.NightScrollbar.create({
      scroller: window,
      onScroll
    });
    cat = scrollbar.cat;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
