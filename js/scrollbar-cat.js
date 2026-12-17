(() => {
  "use strict";

  // Night sky scrollbar with black cat (#85)
  // Creates a cat overlay that follows scroll position with sparkle trail

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let catEl = null;
  let sparkles = [];
  const MAX_SPARKLES = 20;

  function createElements() {
    if (catEl) return;

    // Create cat element
    catEl = document.createElement("div");
    catEl.className = "scrollbar-cat";
    catEl.setAttribute("aria-hidden", "true");
    document.body.appendChild(catEl);

    updatePositions();
  }

  function updatePositions() {
    if (!catEl) return;

    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const scrollProgress = scrollHeight > 0 ? scrollTop / scrollHeight : 0;

    // Get scrollbar width (varies by browser)
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    // Position the cat on the right edge, aligned with scrollbar
    const catY = scrollProgress * (window.innerHeight - 24);
    catEl.style.top = `${catY}px`;
    catEl.style.right = `${scrollbarWidth}px`;
  }

  function createSparkle() {
    if (!catEl || reduceMotion) return;
    if (sparkles.length >= MAX_SPARKLES) return;

    const sparkle = document.createElement("div");
    sparkle.className = "sparkle";

    const rect = catEl.getBoundingClientRect();
    const offsetX = (Math.random() - 0.5) * 12;
    const offsetY = Math.random() * 15;

    sparkle.style.left = `${rect.left + offsetX}px`;
    sparkle.style.top = `${rect.top + offsetY}px`;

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
    updatePositions();

    // Create sparkles when scrolling (throttled)
    const now = Date.now();
    if (now - sparkleThrottle > 80) {
      createSparkle();
      sparkleThrottle = now;
    }
  }

  function init() {
    createElements();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updatePositions, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
