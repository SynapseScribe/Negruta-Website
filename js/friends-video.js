// Friends section: the portraits are videos that behave like still old
// pictures — they show their poster frame by default.
//
// Sound policy:
// - Hovering plays the video SILENTLY (muted) and must NOT pause the mini
//   player. The videos carry data-hover-play, which makes js/mini-player.js
//   skip its automatic video coordination for them.
// - Clicking makes the sound hearable: the video is unmuted, plays audibly,
//   and the mini player is paused/resumed explicitly via window.bgmVideoState.
//   Clicking again (or moving the mouse away) silences it, rewinds to the
//   still frame and hands the music back.
// - On touch devices (no hover), a tap toggles the same audible playback.

(function () {
  "use strict";

  function setBgmVideoState(isPlaying) {
    if (typeof window.bgmVideoState === "function") {
      window.bgmVideoState(isPlaying);
    }
  }

  function rewindToStill(video) {
    video.pause();
    try {
      video.currentTime = 0;
    } catch {
      // Setting currentTime before metadata is ready can throw in some
      // browsers; the video is paused either way, so it's safe to ignore.
    }
  }

  function initFriendsVideos() {
    const containers = document.querySelectorAll(".friends .image-container");
    const canHover = window.matchMedia("(hover: hover)").matches;

    containers.forEach((container) => {
      const video = container.querySelector("video");
      if (!video) return;

      video.muted = true;

      // A video that finishes (while audible) falls back to the still frame
      // and resumes the mini player, same as a mouse-out.
      video.addEventListener("ended", () => {
        const wasAudible = !video.muted;
        rewindToStill(video);
        if (wasAudible) {
          video.muted = true;
          setBgmVideoState(false);
        }
      });

      if (canHover) {
        // Hover: silent playback, music keeps playing.
        container.addEventListener("mouseenter", () => {
          video.play().catch(() => {});
        });
        container.addEventListener("mouseleave", () => {
          const wasAudible = !video.muted;
          rewindToStill(video);
          if (wasAudible) {
            video.muted = true;
            setBgmVideoState(false);
          }
        });
      }

      // Click: toggle audible playback (and the mini player). Works on both
      // mouse and touch; on touch-only devices this is the only trigger.
      container.addEventListener("click", () => {
        if (video.muted) {
          video.muted = false;
          video.play().catch(() => {});
          setBgmVideoState(true); // pause the mini player while audible
        } else {
          rewindToStill(video);
          video.muted = true;
          setBgmVideoState(false); // hand the music back
        }
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFriendsVideos);
  } else {
    initFriendsVideos();
  }
})();
