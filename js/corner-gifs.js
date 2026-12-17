// Scales the corner GIFs (top-left / top-right) to exactly match the
// header height. The header height is content-driven (padding + heading +
// tagline) and shrinks at the 768px breakpoint, so we measure it via
// clientHeight (which excludes the gold border-bottom band, keeping the
// band visible) and expose it as the --corner-gif-h custom property
// consumed by .corner-gif in style.css. ResizeObserver keeps it in sync
// on viewport/font changes.
(function () {
  const header = document.querySelector("header");
  if (!header) return;

  function syncHeaderHeight() {
    document.documentElement.style.setProperty(
      "--corner-gif-h",
      header.clientHeight + "px"
    );
  }

  syncHeaderHeight();

  if ("ResizeObserver" in window) {
    new ResizeObserver(syncHeaderHeight).observe(header);
  } else {
    window.addEventListener("resize", syncHeaderHeight);
  }
})();
