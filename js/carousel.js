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
  pauseInactiveVideos(carousel);
}
window.moveSlide = moveSlide;

// Carousel videos never autoplay. When the slide changes, pause any video
// that is no longer on screen so its audio doesn't keep playing in the
// background. (js/mini-player.js pauses the background music while videos play.)
function pauseInactiveVideos(carousel) {
  const slides = carousel.querySelector(".carousel-slides");
  if (!slides) return;
  const active = Number(slides.dataset.currentSlide || 0);
  slides.querySelectorAll("video").forEach((video, i) => {
    if (i !== active) video.pause();
  });
}

function initVideoCarousels() {
  document.querySelectorAll(".carousel").forEach((carousel) => {
    const slides = carousel.querySelector(".carousel-slides");
    if (!slides) return;
    if (!slides.dataset.currentSlide) slides.dataset.currentSlide = "0";
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initVideoCarousels);
} else {
  initVideoCarousels();
}
