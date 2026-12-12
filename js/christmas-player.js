// Issue #69: Christmas playlist embed.
// Desktop shows the full playlist (YouTube "videoseries" embed). On mobile
// (<= 768px, the site's responsive breakpoint) the playlist panel eats the
// screen, so we swap in a plain single-video player instead.
(function () {
  const player = document.getElementById("christmas-player");
  if (!player) return;

  const PLAYLIST_SRC =
    "https://www.youtube-nocookie.com/embed/videoseries?list=PLbaA51y7FXDnLYSOkpUMfX85hgnHc0U5G";
  const SINGLE_VIDEO_SRC = "https://www.youtube-nocookie.com/embed/ZVzRAeDV4tU";
  const mobileQuery = window.matchMedia("(max-width: 768px)");

  const applyEmbed = () => {
    const next = mobileQuery.matches ? SINGLE_VIDEO_SRC : PLAYLIST_SRC;
    if (player.getAttribute("src") !== next) {
      player.setAttribute("src", next);
    }
  };

  applyEmbed();

  if (typeof mobileQuery.addEventListener === "function") {
    mobileQuery.addEventListener("change", applyEmbed);
  } else if (typeof mobileQuery.addListener === "function") {
    mobileQuery.addListener(applyEmbed); // older Safari
  }
})();
