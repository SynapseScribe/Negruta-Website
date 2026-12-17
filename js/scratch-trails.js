(() => {
  "use strict";

  // Cat scratch effect: holding the left mouse button on the page background
  // swaps the mouse-emoji cursor for a paw emoji (via body.scratching in
  // style.css). Dragging stamps bumpy orange claw trails: 4 parallel wavy
  // bands of overlapping circles, like claw marks, fading out over time.

  const TRAIL_COLOR = "#e8500f";
  const BAND_COUNT = 4; // parallel claw trails
  const BAND_SPACING = 14; // px between band centers (claw marks on skin)
  const BAND_RADIUS = 3.2; // thin line width
  const STEP = 5; // px of pointer movement between stamps
  const LIFETIME = 2400; // ms until a stamp has fully faded
  const MAX_STAMPS = 800;

  // Don't start a scratch when pressing on interactive controls.
  const INTERACTIVE =
    "a, button, input, textarea, select, label, video, iframe, canvas, dialog, [role='button'], [role='slider']";

  const canvas = document.createElement("canvas");
  canvas.id = "scratch-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  let stamps = [];
  let running = false;
  let scratching = false;
  let lastX = 0;
  let lastY = 0;
  let wob = 0; // persistent random walk for parallel claw undulation

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  // A stamp is one short segment of the drag, drawn as BAND_COUNT parallel
  // bumpy bands. Random jitter is pre-computed here so the shape stays
  // stable while the stamp fades.
  function makeStamp(x0, y0, x1, y1) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    const nx = dist ? -dy / dist : 0;
    const ny = dist ? dx / dist : 1;
    const steps = Math.max(1, Math.round(dist / STEP));
    // Shared smooth wobble so the 4 bands undulate in parallel, like
    // real claw marks on skin.
    const wobble = [];
    for (let s = 0; s <= steps; s++) {
      wob = Math.max(-4, Math.min(4, wob + (Math.random() - 0.5) * 2));
      wobble.push(wob);
    }
    const bands = [];
    for (let b = 0; b < BAND_COUNT; b++) {
      const baseOff = (b - (BAND_COUNT - 1) / 2) * BAND_SPACING;
      const radii = [];
      for (let s = 0; s <= steps; s++) {
        radii.push({
          r: BAND_RADIUS * (0.7 + Math.random() * 0.6),
          w: wobble[s]
        });
      }
      bands.push({
        off: baseOff + (Math.random() - 0.5) * 2,
        radii
      });
    }
    return { x0, y0, x1, y1, nx, ny, birth: performance.now(), bands };
  }

  function drawStamp(st, alpha) {
    ctx.globalAlpha = alpha;
    for (const band of st.bands) {
      ctx.beginPath();
      const denom = band.radii.length - 1;
      for (let s = 0; s < band.radii.length; s++) {
        const t = denom ? s / denom : 0;
        const cx =
          st.x0 + (st.x1 - st.x0) * t + st.nx * (band.off + band.radii[s].w);
        const cy =
          st.y0 + (st.y1 - st.y0) * t + st.ny * (band.off + band.radii[s].w);
        ctx.moveTo(cx + band.radii[s].r, cy);
        ctx.arc(cx, cy, band.radii[s].r, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }

  function tick(now) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    while (stamps.length && now - stamps[0].birth > LIFETIME) stamps.shift();
    if (stamps.length > MAX_STAMPS) {
      stamps.splice(0, stamps.length - MAX_STAMPS);
    }
    ctx.fillStyle = TRAIL_COLOR;
    for (const st of stamps) {
      const age = (now - st.birth) / LIFETIME;
      drawStamp(st, 1 - age * age);
    }
    ctx.globalAlpha = 1;
    if (stamps.length) {
      requestAnimationFrame(tick);
    } else {
      running = false;
    }
  }

  function addStamp(x, y) {
    stamps.push(makeStamp(lastX, lastY, x, y));
    lastX = x;
    lastY = y;
    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
  }

  function endScratch() {
    if (!scratching) return;
    scratching = false;
    document.body.classList.remove("scratching");
  }

  document.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.pointerType === "touch") return;
    if (e.target.closest(INTERACTIVE)) return;
    scratching = true;
    wob = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    document.body.classList.add("scratching");
    e.preventDefault();
  });

  window.addEventListener("pointermove", (e) => {
    if (!scratching) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    if (Math.hypot(dx, dy) >= STEP) addStamp(e.clientX, e.clientY);
  });

  window.addEventListener("pointerup", endScratch);
  window.addEventListener("pointercancel", endScratch);
  window.addEventListener("blur", endScratch);
})();
