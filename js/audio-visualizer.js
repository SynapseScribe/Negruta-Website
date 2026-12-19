// Audio visualizer for the mini-player: a compact row of vertical bars drawn
// on a small canvas between the now-playing line and the controls row (see
// index.html). The module is self-contained: mini-player.js just hands it the
// two deck <audio> elements via window.initMiniPlayerVisualizer.
//
// How it works:
// - The Web Audio graph (MediaElementSource per deck -> AnalyserNode ->
//   destination) is built lazily on the first user gesture. Until then audio
//   routing is untouched, so the player's autoplay-policy behaviour is
//   unchanged; after a gesture the AudioContext is allowed to start, and
//   tapping BOTH deck elements keeps the bars moving through crossfades.
//   Element volume/mute still apply, so the crossfade is unaffected.
// - Each bar covers a log-spaced frequency band; its target height is the
//   band energy shaped by a symmetrical Gaussian envelope (tallest in the
//   middle, ~e^-2 at the ends). Displayed heights ease toward the target with
//   a fast attack / slow release, time-based so the feel is refresh-rate
//   independent.
// - Colour is an iridescent teal -> violet -> magenta -> pink ramp, mirrored
//   left-right and drifting slowly over time, with a soft glow (shadow blur).
// - prefers-reduced-motion: a static profile is drawn instead of animating.
// - If Web Audio is missing or throws, the canvas simply stays empty and the
//   player is unaffected.

(function () {
  "use strict";

  // --- tuning ----------------------------------------------------------------
  const FREQ_MIN_HZ = 55; // lowest band
  const FREQ_MAX_HZ = 15000; // highest band (clamped below Nyquist)
  const FFT_SIZE = 1024;
  const ATTACK_MS = 45; // rise time constant (snappy on beats)
  const RELEASE_MS = 240; // fall time constant (smooth decay)
  const GLOW_BLUR = 6; // canvas shadow blur in device px
  const BAR_SLOT_PX = 11; // target width of one bar slot
  const SMOOTHING = 0.65; // analyser's own smoothing

  // --- state -------------------------------------------------------------------
  let canvas = null;
  let ctx = null;
  let decks = []; // <audio> elements tapped by the analyser
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let graphBroken = false; // Web Audio unavailable/failed: stop trying

  let cssWidth = 0;
  let cssHeight = 0;

  let barCount = 0;
  let envelope = []; // Gaussian weight per bar (0..1, 1 at centre)
  let bandStart = []; // first FFT bin per bar
  let bandEnd = []; // one-past-last FFT bin per bar
  let levels = []; // eased display value per bar (0..1)

  let rafId = 0;
  let lastFrameTime = 0;
  let reducedMotion = false;
  let motionQuery = null;

  // --- geometry --------------------------------------------------------------------

  function rebuildGeometry() {
    const next = Math.max(8, Math.min(48, Math.floor(cssWidth / BAR_SLOT_PX)));
    if (next === barCount) return;
    barCount = next;

    // Symmetrical Gaussian profile: 1 at the centre bar, ~e^-2 at both ends.
    const centre = (barCount - 1) / 2;
    const sigma = barCount / 4;
    envelope = new Array(barCount);
    for (let i = 0; i < barCount; i++) {
      const d = i - centre;
      envelope[i] = Math.exp(-(d * d) / (2 * sigma * sigma));
    }

    levels = new Array(barCount).fill(0);

    if (analyser) computeBandRanges();
  }

  function computeBandRanges() {
    // Log-spaced bands across the range the analyser provides: each bar owns
    // an equal ratio of frequencies, matching how pitch is perceived.
    const binCount = analyser.frequencyBinCount;
    const binWidthHz = audioCtx.sampleRate / FFT_SIZE;
    const maxHz = Math.min(FREQ_MAX_HZ, (audioCtx.sampleRate / 2) * 0.95);
    const ratio = maxHz / FREQ_MIN_HZ;
    bandStart = new Array(barCount);
    bandEnd = new Array(barCount);
    for (let i = 0; i < barCount; i++) {
      const f0 = FREQ_MIN_HZ * Math.pow(ratio, i / barCount);
      const f1 = FREQ_MIN_HZ * Math.pow(ratio, (i + 1) / barCount);
      const start = Math.min(
        binCount - 1,
        Math.max(0, Math.floor(f0 / binWidthHz))
      );
      const end = Math.min(
        binCount,
        Math.max(start + 1, Math.ceil(f1 / binWidthHz))
      );
      bandStart[i] = start;
      bandEnd[i] = end;
    }
  }

  function syncCanvasSize() {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    cssWidth = rect.width;
    cssHeight = rect.height;
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rebuildGeometry();
    if (reducedMotion) drawStaticProfile();
  }

  // --- audio graph -------------------------------------------------------------------

  function ensureGraph() {
    if (graphBroken || analyser) return;
    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextCtor) {
      graphBroken = true;
      return;
    }
    try {
      audioCtx = new AudioContextCtor();
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = FFT_SIZE;
      analyser.smoothingTimeConstant = SMOOTHING;
      freqData = new Uint8Array(analyser.frequencyBinCount);
      for (const el of decks) {
        audioCtx.createMediaElementSource(el).connect(analyser);
      }
      analyser.connect(audioCtx.destination);
      computeBandRanges();
      const resume = audioCtx.resume();
      if (resume && typeof resume.catch === "function") resume.catch(() => {});
    } catch (error) {
      console.warn("Mini player visualizer: Web Audio unavailable:", error);
      graphBroken = true;
      analyser = null;
    }
  }

  // --- animation -------------------------------------------------------------------------

  function easeLevels(dt) {
    if (!analyser) return;
    analyser.getByteFrequencyData(freqData);
    // Time-based easing: the same feel at 60 Hz, 144 Hz, or after a stall.
    const kAttack = 1 - Math.exp(-dt / ATTACK_MS);
    const kRelease = 1 - Math.exp(-dt / RELEASE_MS);
    for (let i = 0; i < barCount; i++) {
      let peak = 0;
      for (let b = bandStart[i]; b < bandEnd[i]; b++) {
        if (freqData[b] > peak) peak = freqData[b];
      }
      const target = envelope[i] * (peak / 255);
      const v = levels[i];
      levels[i] = v + (target - v) * (target > v ? kAttack : kRelease);
    }
  }

  function drawFrame(now) {
    ctx.clearRect(0, 0, cssWidth, cssHeight);
    if (!barCount || cssWidth <= 0) return;
    const slot = cssWidth / barCount;
    const barWidth = Math.max(2, Math.min(slot - 2, slot * 0.62));
    const centre = (barCount - 1) / 2;
    ctx.shadowBlur = GLOW_BLUR;

    for (let i = 0; i < barCount; i++) {
      const height = levels[i] * (cssHeight - 1);
      if (height < 0.75) continue;

      // Mirrored iridescent ramp: magenta/pink at the centre, teal at the
      // ends (violet in between), drifting slowly with time.
      const spread = centre === 0 ? 0 : Math.abs(i - centre) / centre;
      const hue = Math.max(
        160,
        Math.min(
          345,
          335 - 165 * spread + 18 * Math.sin(now * 0.0006 + spread * 3)
        )
      );

      const x = slot * (i + 0.5) - barWidth / 2;
      const y = cssHeight - height;
      const gradient = ctx.createLinearGradient(0, y, 0, cssHeight);
      gradient.addColorStop(0, "hsla(" + hue + ", 95%, 70%, 0.95)");
      gradient.addColorStop(1, "hsla(" + hue + ", 85%, 45%, 0.45)");
      ctx.fillStyle = gradient;
      ctx.shadowColor = "hsla(" + hue + ", 95%, 60%, 0.55)";

      const radius = Math.min(barWidth / 2, height / 2, 3);
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(x, y, barWidth, height, radius);
      } else {
        ctx.rect(x, y, barWidth, height);
      }
      ctx.fill();
    }
  }

  function frame(now) {
    rafId = window.requestAnimationFrame(frame);
    if (!canvas || canvas.hidden) {
      lastFrameTime = now;
      return;
    }
    const dt = lastFrameTime ? Math.min(100, now - lastFrameTime) : 16;
    lastFrameTime = now;

    // Safety net: some browsers suspend the context while the tab is hidden.
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();

    easeLevels(dt);
    drawFrame(now);
  }

  function drawStaticProfile() {
    // prefers-reduced-motion: a calm, fixed Gaussian profile, no animation.
    if (!ctx) return;
    for (let i = 0; i < barCount; i++) levels[i] = envelope[i] * 0.5;
    drawFrame(0);
  }

  function applyMotionPreference() {
    const shouldReduce = motionQuery.matches;
    if (shouldReduce === reducedMotion) return;
    reducedMotion = shouldReduce;
    if (reducedMotion) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
      drawStaticProfile();
    } else {
      lastFrameTime = 0;
      rafId = window.requestAnimationFrame(frame);
    }
  }

  // --- entry point ----------------------------------------------------------------------------

  function initMiniPlayerVisualizer(elements) {
    canvas = document.getElementById("mini-player-visualizer");
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    if (!ctx) return;
    decks = Array.isArray(elements) ? elements.filter(Boolean) : [];

    motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion = motionQuery.matches;
    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", applyMotionPreference);
    }

    // Build the Web Audio graph on the first user gesture: after a real user
    // activation the AudioContext is allowed to start, and routing the decks
    // through it changes nothing about playback (element volume/mute still
    // apply). Before any gesture the canvas simply stays empty.
    const unlock = () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      ensureGraph();
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);

    if ("ResizeObserver" in window) {
      new ResizeObserver(syncCanvasSize).observe(canvas);
    } else {
      window.addEventListener("resize", syncCanvasSize);
    }
    syncCanvasSize();

    if (reducedMotion) {
      drawStaticProfile();
    } else {
      rafId = window.requestAnimationFrame(frame);
    }
  }

  window.initMiniPlayerVisualizer = initMiniPlayerVisualizer;
})();
