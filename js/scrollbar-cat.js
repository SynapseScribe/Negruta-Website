(() => {
  "use strict";

  // Night sky scrollbar with black cat (#85).
  // Native scrollbars are hidden (style.css); this builds a fixed overlay
  // that mimics one: a starry night-sky track, a crescent moon inside it,
  // a thumb tracking the scroll position, and a black cat riding the
  // track with a sparkle trail (Nyan-Cat style). Works identically in
  // Chrome, Edge and Firefox because it is plain DOM, not scrollbar CSS.

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let wrap = null;
  let thumb = null;
  let cat = null;
  const sparkles = [];
  const MAX_SPARKLES = 20;

  function build() {
    wrap = document.createElement("div");
    wrap.className = "night-scrollbar";
    wrap.setAttribute("aria-hidden", "true");

    const track = document.createElement("div");
    track.className = "night-scrollbar-track";

    const moon = document.createElement("div");
    moon.className = "night-scrollbar-moon";
    moon.textContent = "🌙";

    thumb = document.createElement("div");
    thumb.className = "night-scrollbar-thumb";

    cat = document.createElement("div");
    cat.className = "scrollbar-cat";
    cat.textContent = "🐈‍⬛";

    track.addEventListener("pointerdown", onTrackPointerDown);

    wrap.append(track, moon, thumb, cat);
    document.body.appendChild(wrap);
    update();
  }

  function update() {
    if (!wrap) return;

    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const ratio =
      maxScroll > 0 ? (window.scrollY || doc.scrollTop) / maxScroll : 0;

    // Thumb height mirrors the viewport/content ratio; its top follows ratio.
    const trackH = wrap.clientHeight;
    const thumbH = Math.max(
      40,
      trackH * (window.innerHeight / doc.scrollHeight)
    );
    thumb.style.height = `${thumbH}px`;
    thumb.style.top = `${ratio * (trackH - thumbH)}px`;

    // Cat rides the track at the current scroll position, clamped inside.
    const catH = cat.offsetHeight || 20;
    const catTop = ratio * trackH - catH / 2;
    cat.style.top = `${Math.min(Math.max(catTop, -catH / 2), trackH - catH / 2)}px`;
  }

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
    update();

    // Sparkle trail while scrolling (throttled).
    const now = Date.now();
    if (now - sparkleThrottle > 80) {
      spawnSparkle();
      sparkleThrottle = now;
    }
  }

  // Clicking the track (or the thumb, which sits on it) jumps the page to
  // the position the click maps to, exactly like a native scrollbar track.
  function onTrackPointerDown(event) {
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    if (maxScroll <= 0 || !wrap) return;

    const trackH = wrap.clientHeight;
    const thumbH = parseFloat(thumb.style.height) || 0;
    const travel = trackH - thumbH;
    if (travel <= 0) return;

    const y = event.clientY - wrap.getBoundingClientRect().top;
    // Map the click so the thumb centers on the pointer, clamped to [0, 1].
    const ratio = Math.min(Math.max((y - thumbH / 2) / travel, 0), 1);

    window.scrollTo(0, ratio * maxScroll);
  }

  function init() {
    build();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
