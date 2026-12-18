// Issue #69: Christmas playlist embed.
// Desktop shows the full playlist (YouTube "videoseries" embed). On mobile
// (<= 768px, the site's responsive breakpoint) the playlist panel eats the
// screen, so we swap in a plain single-video player instead.
(function () {
  const iframe = document.getElementById("christmas-player");
  if (!iframe) return;

  const PLAYLIST_ID = "PLbaA51y7FXDnLYSOkpUMfX85hgnHc0U5G";
  const SINGLE_VIDEO_ID = "ZVzRAeDV4tU";
  const START_INDEX = 8;
  const mobileQuery = window.matchMedia("(max-width: 768px)");

  // The IFrame Player API needs JavaScript access and the page's origin.
  const embedUrl = new URL(iframe.src);
  embedUrl.searchParams.set("enablejsapi", "1");
  embedUrl.searchParams.set("origin", window.location.origin);
  iframe.src = embedUrl.toString();

  let player;
  let ytWasPlaying = false;

  // Pause the page's background music while the playlist plays and resume
  // it when playback stops (js/mini-player.js). YouTube re-fires state events
  // during playback (e.g. buffering), so only act on transitions between
  // playing and not playing.
  function onPlayerStateChange(event) {
    const state = event.data;
    const isPlaying =
      state === window.YT.PlayerState.PLAYING ||
      state === window.YT.PlayerState.BUFFERING;
    if (isPlaying === ytWasPlaying) return;
    ytWasPlaying = isPlaying;
    if (window.bgmVideoState) window.bgmVideoState(isPlaying);
  }

  function applyEmbed() {
    if (!player) return;

    if (mobileQuery.matches) {
      player.cueVideoById({ videoId: SINGLE_VIDEO_ID });
    } else {
      player.cuePlaylist({
        listType: "playlist",
        list: PLAYLIST_ID,
        index: START_INDEX
      });
    }
  }

  function initPlayer() {
    if (player || !window.YT || !window.YT.Player) return;

    player = new window.YT.Player(iframe, {
      events: {
        onReady: applyEmbed,
        onStateChange: onPlayerStateChange
      }
    });
  }

  window.onYouTubeIframeAPIReady = initPlayer;

  if (window.YT && window.YT.Player) {
    initPlayer();
  } else {
    const apiScript = document.createElement("script");
    apiScript.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(apiScript);
  }

  if (typeof mobileQuery.addEventListener === "function") {
    mobileQuery.addEventListener("change", applyEmbed);
  } else {
    mobileQuery.addListener(applyEmbed); // Older Safari
  }
})();
