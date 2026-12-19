(() => {
  "use strict";

  // Shared night-sky scrollbar overlay widget (#85). Native scrollbars are
  // hidden (style.css); this builds the DOM overlay - starry track, crescent
  // moon, glowing thumb, riding cat - and keeps its geometry in sync with a
  // scroller (window or an element). It also wires native-scrollbar
  // interaction: pressing the track jumps the scroll position, and dragging
  // follows the pointer live (behavior: "instant" overrides the global CSS
  // scroll-behavior: smooth, and preventDefault stops the browser's native
  // text-selection drag from cancelling the pointer session mid-drag).
  //
  // Consumers: js/scrollbar-cat.js (page scrollbar) and js/mini-player.js
  // (playlist panel scrollbar), so both behave identically.

  function create(options) {
    const scroller = options.scroller; // window | Element
    const target = options.target || document.body;
    const modifier = options.modifier || "";
    const onScroll = options.onScroll || null;
    const isWindow = scroller === window;

    const wrap = document.createElement("div");
    wrap.className = ("night-scrollbar " + modifier).trim();
    wrap.setAttribute("aria-hidden", "true");

    const track = document.createElement("div");
    track.className = "night-scrollbar-track";

    const moon = document.createElement("div");
    moon.className = "night-scrollbar-moon";
    moon.textContent = "🌙";

    const thumb = document.createElement("div");
    thumb.className = "night-scrollbar-thumb";

    const cat = document.createElement("div");
    cat.className = "scrollbar-cat";
    cat.textContent = "🐈‍⬛";

    wrap.append(track, moon, thumb, cat);
    target.appendChild(wrap);

    function metrics() {
      const root = document.documentElement;
      return {
        scrollHeight: isWindow ? root.scrollHeight : scroller.scrollHeight,
        clientHeight: isWindow
          ? window.innerHeight
          : scroller.clientHeight,
        scrollTop: isWindow
          ? window.scrollY || root.scrollTop
          : scroller.scrollTop
      };
    }

    // Thumb height mirrors the visible/content ratio; its top follows the
    // scroll ratio. The cat is clamped so its full height always stays
    // inside the track (anything outside gets clipped by the viewport or
    // the panel).
    function update() {
      const m = metrics();
      // Compact/collapsed form: nothing to show, hide the whole overlay so
      // the track border, moon and cat cannot bleed through at zero height.
      if (m.clientHeight === 0) {
        wrap.style.display = "none";
        return;
      }
      wrap.style.display = "";

      const trackH = wrap.clientHeight;
      const maxScroll = m.scrollHeight - m.clientHeight;
      const ratio = maxScroll > 0 ? m.scrollTop / maxScroll : 0;

      const thumbH = Math.max(
        40,
        trackH * (m.clientHeight / m.scrollHeight)
      );
      thumb.style.height = `${thumbH}px`;
      thumb.style.top = `${ratio * (trackH - thumbH)}px`;

      const catH = cat.offsetHeight || 20;
      const clampedCenter = Math.min(
        Math.max(ratio * trackH, catH / 2),
        trackH - catH / 2
      );
      cat.style.top = `${clampedCenter}px`;
    }

    // Map a pointer Y position to a scroll position: the thumb centers on
    // the pointer, clamped to the track. Same math as a native scrollbar.
    function scrollToPointer(clientY) {
      const m = metrics();
      const maxScroll = m.scrollHeight - m.clientHeight;
      if (maxScroll <= 0) return;

      const trackH = wrap.clientHeight;
      const thumbH = parseFloat(thumb.style.height) || 0;
      const travel = trackH - thumbH;
      if (travel <= 0) return;

      const y = clientY - wrap.getBoundingClientRect().top;
      const ratio = Math.min(Math.max((y - thumbH / 2) / travel, 0), 1);
      const top = ratio * maxScroll;

      if (isWindow) {
        window.scrollTo({ top, behavior: "instant" });
      } else {
        scroller.scrollTo({ top, behavior: "instant" });
      }
    }

    let dragging = false;

    track.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return; // left button / touch / pen only
      event.preventDefault(); // no text-selection drag (would fire pointercancel)
      // Keep the drag from bubbling to document-level listeners, notably
      // scratch-trails.js, which would otherwise stamp claw marks.
      event.stopPropagation();
      dragging = true;
      try {
        track.setPointerCapture(event.pointerId);
      } catch {
        // capture unavailable; window listeners still track the drag
      }
      scrollToPointer(event.clientY);
    });
    // Drag tracking lives on window so it keeps working even if pointer
    // capture is unavailable or gets cancelled by the browser.
    window.addEventListener("pointermove", (event) => {
      if (dragging) scrollToPointer(event.clientY);
    });
    const endDrag = () => {
      dragging = false;
    };
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    const handleScroll = () => {
      update();
      if (onScroll) onScroll();
    };
    scroller.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    if (!isWindow && "ResizeObserver" in window) {
      new ResizeObserver(update).observe(scroller);
    }

    update();

    return { wrap, track, thumb, cat, update };
  }

  window.NightScrollbar = { create };
})();