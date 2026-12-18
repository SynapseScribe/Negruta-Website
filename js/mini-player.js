// Mini audio player (#87): fixed bottom-right jukebox for the local playlist.
// Playlist data: assets/lists/playlist.json ([{artist, title, src}]).
// Consolidated music module (absorbs the retired js/bgm.js): playlist track 0
// doubles as the site BGM (same file as the old #bgmAudio element), so the
// single <audio id="mini-player-audio"> is the only music element on the page.
// Video coordination + window.bgmVideoState (used by js/christmas-player.js)
// live here too: videos playing pause the music, all stopped resumes it.
// Autoplay policy: browsers block audible autoplay until a user gesture, so on
// load we try audible first, fall back to muted playback (muted autoplay is
// generally allowed) and unmute on the first pointerdown/keydown. Hover is NOT
// a user-activation gesture, so it cannot unlock audible playback.

const MINI_PLAYER_PLAYLIST_URL = "assets/lists/playlist.json";

let miniPlayerTracks = [];
let miniPlayerCurrentIndex = -1;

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

// --- video coordination + autoplay policy (consolidated from js/bgm.js) ---
let activeVideos = 0;
let gestureUnlockRegistered = false;

function onVideoStart() {
  activeVideos++;
  if (activeVideos === 1) miniPlayerAudio.pause();
}

function onVideoStop() {
  if (activeVideos === 0) return;
  activeVideos--;
  if (activeVideos === 0) playMusic();
}

// Audible autoplay can be blocked until a user gesture; fall back to muted
// playback (generally allowed) until a gesture unmutes it.
function playMusic() {
  const attempt = miniPlayerAudio.play();
  if (attempt && typeof attempt.catch === "function") {
    attempt.catch(tryMutedPlayback);
  }
}

function tryMutedPlayback() {
  miniPlayerAudio.muted = true;
  miniPlayerAudio.play().catch(() => {
    // Even muted playback is blocked: the gesture unlock listener registered
    // on init retries on the first pointerdown/keydown.
  });
}

// First pointerdown/keydown anywhere unmutes and resumes playback, so interacting
// with the page starts the music. Exception: a gesture aimed at the play/pause
// button must NOT resume here - that click's own toggle handler starts playback
// from the paused state, and resuming on the pointerdown would flip state twice
// for the same click (play -> pause).
function registerGestureUnlock() {
  if (gestureUnlockRegistered) return;
  gestureUnlockRegistered = true;
  const unlock = (event) => {
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
    gestureUnlockRegistered = false;
    miniPlayerAudio.muted = false;
    const target = event.target;
    const onPlayButton =
      target instanceof Element && target.closest("#mini-player-play-pause");
    if (!onPlayButton && miniPlayerAudio.paused) playMusic();
  };
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });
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
  // Track 0 is the site BGM: loop it, like the retired #bgmAudio element did.
  miniPlayerAudio.loop = miniPlayerCurrentIndex === 0;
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

  // Track 0 doubles as the site BGM: load it (no autoplay yet) so the player
  // shows it as the current track, then hand over to the autoplay policy.
  loadMiniPlayerTrack(0, false);
  registerGestureUnlock();

  // Video coordination (consolidated from js/bgm.js): media play/pause/ended
  // events do NOT bubble, so delegate them in capture phase on document (the
  // old bgm.js bubble-delegation never fired); the YouTube iframe reports
  // via window.bgmVideoState.
  document.addEventListener(
    "play",
    (event) => {
      if (event.target instanceof HTMLVideoElement) onVideoStart();
    },
    true
  );
  document.addEventListener(
    "pause",
    (event) => {
      if (event.target instanceof HTMLVideoElement) onVideoStop();
    },
    true
  );
  document.addEventListener(
    "ended",
    (event) => {
      if (event.target instanceof HTMLVideoElement) onVideoStop();
    },
    true
  );
  window.bgmVideoState = function (isPlaying) {
    if (isPlaying) onVideoStart();
    else onVideoStop();
  };

  playMusic();

  miniPlayerPlayPauseBtn.addEventListener("click", () => {
    if (miniPlayerAudio.paused) {
      playMusic();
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

  miniPlayerAudio.addEventListener("play", updateMiniPlayerPlayPause);
  miniPlayerAudio.addEventListener("pause", updateMiniPlayerPlayPause);
  miniPlayerAudio.addEventListener("ended", () => {
    loadMiniPlayerTrack(miniPlayerCurrentIndex + 1, true);
  });
  miniPlayerAudio.addEventListener("error", () => {
    console.warn(`Mini player failed to load: ${miniPlayerAudio.src}`);
    updateMiniPlayerPlayPause();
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

  // Wheel over the volume bar adjusts volume instead of scrolling the page.
  // Line-mode deltas (Firefox) are normalized to a pixel scale so one notch
  // feels the same on every browser; magnitude scales with scroll effort.
  miniPlayerVolumeInput.addEventListener(
    "wheel",
    (event) => {
      if (event.deltaY === 0) return;
      event.preventDefault();
      const lineScale = event.deltaMode === 1 ? 40 : 1;
      const step = Math.min((Math.abs(event.deltaY) * lineScale) / 2000, 0.5);
      const next = Math.min(
        1,
        Math.max(0, miniPlayerAudio.volume - Math.sign(event.deltaY) * step)
      );
      miniPlayerAudio.volume = next;
      miniPlayerVolumeInput.value = String(next);
    },
    { passive: false }
  );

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
