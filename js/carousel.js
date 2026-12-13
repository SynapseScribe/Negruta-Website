// Multi-carousel support: per-container slide state lives on the
// .carousel-slides element itself (dataset.currentSlide), so several
// carousels can coexist on one page. Buttons call moveSlide(this, direction).

function moveSlide(button, direction) {
  const carousel =
    button && button.closest ? button.closest(".carousel") : null;
  if (!carousel) return;
  const slides = carousel.querySelector(".carousel-slides");
  if (!slides) return;

  const totalSlides = slides.children.length;
  if (totalSlides === 0) return;

  let current = Number(slides.dataset.currentSlide || 0);
  current = (current + direction + totalSlides) % totalSlides;
  slides.dataset.currentSlide = String(current);
  slides.style.transform = `translateX(-${current * 100}%)`;
  syncVideos(carousel);
}
window.moveSlide = moveSlide;

// --- Video autoplay for video carousels (issue #68) ---

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);
let gestureRetryRegistered = false;

function attemptPlay(video) {
  if (prefersReducedMotion.matches) return;
  const attempt = video.play();
  if (attempt && typeof attempt.catch === "function") {
    attempt.catch(scheduleGestureRetry);
  }
}

// Autoplay can be blocked until a user gesture; retry after the first
// pointerdown/keydown anywhere on the page.
function scheduleGestureRetry() {
  if (gestureRetryRegistered) return;
  gestureRetryRegistered = true;
  const retry = () => {
    window.removeEventListener("pointerdown", retry);
    window.removeEventListener("keydown", retry);
    gestureRetryRegistered = false;
    document.querySelectorAll(".carousel").forEach(syncVideos);
  };
  window.addEventListener("pointerdown", retry, { once: true });
  window.addEventListener("keydown", retry, { once: true });
}

// Play only the active slide's videos, pause the rest.
function syncVideos(carousel) {
  const slides = carousel.querySelector(".carousel-slides");
  if (!slides) return;
  const videos = slides.querySelectorAll("video");
  if (videos.length === 0) return;

  const active = Number(slides.dataset.currentSlide || 0);
  videos.forEach((video, i) => {
    if (i === active) attemptPlay(video);
    else video.pause();
  });
}

function initVideoCarousels() {
  document.querySelectorAll(".carousel").forEach((carousel) => {
    const slides = carousel.querySelector(".carousel-slides");
    if (!slides) return;
    if (!slides.dataset.currentSlide) slides.dataset.currentSlide = "0";
    syncVideos(carousel);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initVideoCarousels);
} else {
  initVideoCarousels();
}
