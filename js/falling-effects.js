(() => {
  "use strict";

  const SPAWN_INTERVAL = 900;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if (reduceMotion) return;

  // Generic falling-layer spawner: fills a fixed overlay with recycled
  // elements (remove on animationend, respawn from the top). Config drives
  // the per-layer differences (glyphs, count, timings, opacity, drift, jiggle).
  function createFallingLayer(config) {
    const container = document.querySelector(config.containerSelector);
    if (!container) return;

    const {
      className,
      glyphs,
      count,
      minDuration,
      maxDuration,
      minFontSize,
      maxFontSize,
      minOpacity = null,
      maxOpacity = null,
      driftVar = null,
      driftPx = 0,
      windDrift = false,
      jiggle = null
    } = config;

    function spawn(startMidFall) {
      const el = document.createElement("span");
      el.className = className;
      el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      el.style.left = `${Math.random() * 98}%`;
      el.style.fontSize = `${(
        minFontSize +
        Math.random() * (maxFontSize - minFontSize)
      ).toFixed(2)}rem`;
      if (minOpacity !== null) {
        el.style.opacity = (
          minOpacity +
          Math.random() * (maxOpacity - minOpacity)
        ).toFixed(2);
      }
      if (driftVar) {
        // windDrift: one-directional drift, so the whole layer tilts like a
        // breeze blowing; default: symmetric random drift per flake.
        const drift = windDrift
          ? driftPx * (0.4 + Math.random() * 0.6)
          : -driftPx + Math.random() * 2 * driftPx;
        el.style.setProperty(driftVar, `${drift.toFixed(1)}px`);
      }

      const duration =
        minDuration + Math.random() * (maxDuration - minDuration);
      if (jiggle) {
        // Second animation (flake-jiggle) gets its own duration + random phase
        el.style.setProperty(
          "--jiggle",
          `${(jiggle.minPx + Math.random() * (jiggle.maxPx - jiggle.minPx)).toFixed(1)}px`
        );
        const jigglePeriod =
          jiggle.minPeriod +
          Math.random() * (jiggle.maxPeriod - jiggle.minPeriod);
        el.style.animationDuration = `${duration}s, ${jigglePeriod}s`;
        const fallDelay = startMidFall ? `-${Math.random() * duration}s` : "0s";
        el.style.animationDelay = `${fallDelay}, -${
          Math.random() * jigglePeriod
        }s`;
      } else {
        el.style.animationDuration = `${duration}s`;
        if (startMidFall) {
          el.style.animationDelay = `-${Math.random() * duration}s`;
        }
      }

      el.addEventListener("animationend", () => {
        el.remove();
        spawn(false);
      });

      container.appendChild(el);
    }

    for (let i = 0; i < count; i++) {
      spawn(true);
    }
    setInterval(() => {
      if (container.children.length < count) {
        spawn(false);
      }
    }, SPAWN_INTERVAL);
  }

  // Cat treats rain (added alongside the #67 snowflakes)
  createFallingLayer({
    containerSelector: ".falling-treats",
    className: "treat",
    glyphs: ["🐟", "🧶", "🍗", "🐭", "🦴"],
    count: 10,
    minDuration: 12,
    maxDuration: 26,
    minFontSize: 1.2,
    maxFontSize: 2.6
  });

  // Ambient snowfall (#67). windDrift + driftPx give the whole layer a
  // consistent diagonal tilt, like a breeze blowing the flakes sideways.
  createFallingLayer({
    containerSelector: ".snowfall",
    className: "flake",
    glyphs: ["❄", "❅", "❆"],
    count: 60,
    minDuration: 7,
    maxDuration: 15,
    minFontSize: 0.7,
    maxFontSize: 2.1,
    minOpacity: 0.6,
    maxOpacity: 0.95,
    driftVar: "--snow-drift",
    driftPx: 300,
    windDrift: true,
    jiggle: { minPx: 6, maxPx: 18, minPeriod: 4, maxPeriod: 8 }
  });
})();
