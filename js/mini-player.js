// Mini audio player (#87): fixed bottom-right jukebox for the local playlist.
// Playlist data: assets/lists/playlist.json ([{artist, title, src}]).
// BGM coordination: playing pauses the site BGM via window.bgmVideoState (the
// same hook js/christmas-player.js uses); pausing resumes it. bgm.js's
// document-level listeners filter on HTMLVideoElement, so this <audio> element
// cannot double-count.

const MINI_PLAYER_PLAYLIST_URL = "assets/lists/playlist.json";

let miniPlayerTracks = [];
let miniPlayerCurrentIndex = -1;
let miniPlayerBgmPaused = false; // transition guard for bgmVideoState calls

const miniPlayerAudio = document.getElementById("mini-player-audio");
const miniPlayerPrevBtn = document.getElementById("mini-player-prev");
const miniPlayerPlayPauseBtn = document.getElementById(
  "mini-player-play-pause"
);
const miniPlayerNextBtn = document.getElementById("mini-player-next");
const miniPlayerSeek = document.getElementById("mini-player-seek");
const miniPlayerVolumeInput = document.getElementById(
  "mini-player-volume-input"
);
const miniPlayerPlaylistToggle = document.getElementById(
  "mini-player-playlist-toggle"
);
const miniPlayerPlaylist = document.getElementById("mini-player-playlist");
const miniPlayerNow = document.getElementById("mini-player-now");

// Only call bgmVideoState on playing<->paused transitions (counter-safe).
function syncMiniPlayerBgm() {
  const shouldPauseBgm = !miniPlayerAudio.paused;
  if (shouldPauseBgm === miniPlayerBgmPaused) return;
  miniPlayerBgmPaused = shouldPauseBgm;
  if (window.bgmVideoState) window.bgmVideoState(shouldPauseBgm);
}

function formatMiniPlayerTrack(track) {
  return `${track.artist} - ${track.title}`;
}

function updateMiniPlayerPlayPause() {
  const paused = miniPlayerAudio.paused;
  miniPlayerPlayPauseBtn.textContent = paused ? "▶" : "⏸";
  miniPlayerPlayPauseBtn.setAttribute("aria-label", paused ? "Play" : "Pause");
}

function highlightMiniPlayerTrack() {
  const buttons = miniPlayerPlaylist.querySelectorAll("button");
  buttons.forEach((button, index) => {
    if (index === miniPlayerCurrentIndex) {
      button.setAttribute("aria-current", "true");
    } else {
      button.removeAttribute("aria-current");
    }
  });
}

// Wraps around at both ends; autoplay only when audio was playing (or forced).
function loadMiniPlayerTrack(index, autoplay) {
  if (miniPlayerTracks.length === 0) return;
  miniPlayerCurrentIndex =
    ((index % miniPlayerTracks.length) + miniPlayerTracks.length) %
    miniPlayerTracks.length;
  const track = miniPlayerTracks[miniPlayerCurrentIndex];
  miniPlayerAudio.src = track.src;
  miniPlayerNow.textContent = formatMiniPlayerTrack(track);
  highlightMiniPlayerTrack();
  if (autoplay) {
    miniPlayerAudio
      .play()
      .catch((error) => console.log("Mini player play failed:", error));
  }
}

function renderMiniPlayerPlaylist() {
  miniPlayerPlaylist.innerHTML = "";
  miniPlayerTracks.forEach((track, index) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = formatMiniPlayerTrack(track);
    button.addEventListener("click", () => loadMiniPlayerTrack(index, true));
    item.appendChild(button);
    miniPlayerPlaylist.appendChild(item);
  });
}

function disableMiniPlayerControls() {
  [
    miniPlayerPrevBtn,
    miniPlayerPlayPauseBtn,
    miniPlayerNextBtn,
    miniPlayerSeek
  ].forEach((control) => {
    control.disabled = true;
  });
}

async function initMiniPlayer() {
  if (!miniPlayerAudio) return;

  try {
    const res = await fetch(MINI_PLAYER_PLAYLIST_URL);
    if (!res.ok) throw new Error("Failed to load playlist");
    miniPlayerTracks = await res.json();
  } catch (error) {
    console.error("Failed to load mini player playlist:", error);
    disableMiniPlayerControls();
    return;
  }

  if (miniPlayerTracks.length === 0) {
    disableMiniPlayerControls();
    return;
  }

  renderMiniPlayerPlaylist();

  miniPlayerPlayPauseBtn.addEventListener("click", () => {
    if (miniPlayerAudio.paused) {
      if (miniPlayerCurrentIndex === -1) {
        loadMiniPlayerTrack(0, true);
      } else {
        miniPlayerAudio
          .play()
          .catch((error) => console.log("Mini player play failed:", error));
      }
    } else {
      miniPlayerAudio.pause();
    }
  });

  // Prev/next preserve the current playing state (wrap around).
  miniPlayerPrevBtn.addEventListener("click", () =>
    loadMiniPlayerTrack(miniPlayerCurrentIndex - 1, !miniPlayerAudio.paused)
  );
  miniPlayerNextBtn.addEventListener("click", () =>
    loadMiniPlayerTrack(miniPlayerCurrentIndex + 1, !miniPlayerAudio.paused)
  );

  miniPlayerAudio.addEventListener("play", () => {
    updateMiniPlayerPlayPause();
    syncMiniPlayerBgm();
  });
  miniPlayerAudio.addEventListener("pause", () => {
    updateMiniPlayerPlayPause();
    syncMiniPlayerBgm();
  });
  miniPlayerAudio.addEventListener("ended", () => {
    loadMiniPlayerTrack(miniPlayerCurrentIndex + 1, true);
  });
  miniPlayerAudio.addEventListener("error", () => {
    console.warn(`Mini player failed to load: ${miniPlayerAudio.src}`);
    updateMiniPlayerPlayPause();
    syncMiniPlayerBgm();
  });

  miniPlayerSeek.addEventListener("input", () => {
    const duration = miniPlayerAudio.duration;
    if (Number.isFinite(duration) && duration > 0) {
      miniPlayerAudio.currentTime =
        (Number(miniPlayerSeek.value) / 100) * duration;
    }
  });

  miniPlayerAudio.addEventListener("timeupdate", () => {
    const duration = miniPlayerAudio.duration;
    if (Number.isFinite(duration) && duration > 0) {
      miniPlayerSeek.value = String(
        (miniPlayerAudio.currentTime / duration) * 100
      );
    }
  });

  miniPlayerVolumeInput.addEventListener("input", () => {
    miniPlayerAudio.volume = Number(miniPlayerVolumeInput.value);
  });

  miniPlayerPlaylistToggle.addEventListener("click", () => {
    const isHidden = miniPlayerPlaylist.hasAttribute("hidden");
    if (isHidden) {
      miniPlayerPlaylist.removeAttribute("hidden");
    } else {
      miniPlayerPlaylist.setAttribute("hidden", "");
    }
    miniPlayerPlaylistToggle.setAttribute("aria-expanded", String(isHidden));
  });
}

document.addEventListener("DOMContentLoaded", initMiniPlayer);
