// Background music: "Meo Cung Tình Iu - HaiSam x NGHI" plays on page load
// and pauses whenever a video on the page plays (the video carousel or the
// YouTube playlist), resuming once all videos stop.
//
// Browsers block audible autoplay until the user interacts with the page,
// so a blocked play() retries after the first pointerdown/keydown.

(function () {
  const audio = document.getElementById("bgmAudio");
  if (!audio) return;

  // How many videos are currently playing; the music only pauses while
  // this is above zero.
  let activeVideos = 0;

  function onVideoStart() {
    activeVideos++;
    if (activeVideos === 1) audio.pause();
  }

  function onVideoStop() {
    if (activeVideos === 0) return;
    activeVideos--;
    if (activeVideos === 0) tryPlay();
  }

  function tryPlay() {
    const attempt = audio.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch(scheduleGestureRetry);
    }
  }

  // Audible autoplay can be blocked until a user gesture; retry after the
  // first pointerdown/keydown anywhere on the page.
  let gestureRetryRegistered = false;
  function scheduleGestureRetry() {
    if (gestureRetryRegistered) return;
    gestureRetryRegistered = true;
    const retry = () => {
      window.removeEventListener("pointerdown", retry);
      window.removeEventListener("keydown", retry);
      gestureRetryRegistered = false;
      tryPlay();
    };
    window.addEventListener("pointerdown", retry, { once: true });
    window.addEventListener("keydown", retry, { once: true });
  }

  // Carousel videos: native play/pause/ended events bubble up to document,
  // so one delegated listener covers every <video> on the page. The music
  // element itself is an <audio>, so it is filtered out here.
  document.addEventListener("play", (event) => {
    if (event.target instanceof HTMLVideoElement) onVideoStart();
  });
  document.addEventListener("pause", (event) => {
    if (event.target instanceof HTMLVideoElement) onVideoStop();
  });
  document.addEventListener("ended", (event) => {
    if (event.target instanceof HTMLVideoElement) onVideoStop();
  });

  // YouTube videos live in an iframe, so their state is not visible to the
  // events above; js/christmas-player.js calls this from onStateChange.
  window.bgmVideoState = function (isPlaying) {
    if (isPlaying) onVideoStart();
    else onVideoStop();
  };

  tryPlay();
})();
