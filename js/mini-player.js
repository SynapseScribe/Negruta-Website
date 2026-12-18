// Mini audio player (#87): fixed bottom-right jukebox for the local playlist.
// Playlist data: assets/audio/playlist/playlist.json ([{artist, title, src}]).
// Shuffle (on by default) picks next/prev/ended tracks at random; the now
// playing line scrolls like a marquee when the name overflows; the last played
// track is remembered in localStorage for 1 hour (otherwise the page always
// starts with track 0, the BGM).
// Consolidated music module (absorbs the retired js/bgm.js): playlist track 0
// doubles as the site BGM (same file as the old #bgmAudio element), so the
// single <audio id="mini-player-audio"> is the only music element on the page.
// Video coordination + window.bgmVideoState (used by js/christmas-player.js)
// live here too: videos playing pause the music, all stopped resumes it.
// Autoplay policy: browsers block audible autoplay until a user gesture. The
// player always defaults to UNMUTED: if audible autoplay is blocked on load,
// playback simply stays paused until the first pointerdown/keydown anywhere
// (e.g. a click on the page background), which starts it audibly. Hover is
// NOT a user-activation gesture, so it cannot unlock audible playback.

const MINI_PLAYER_PLAYLIST_URL = "assets/audio/playlist/playlist.json";
// Last-played memory: on reload resume the remembered track for 1 hour, after
// expiry (or first ever visit) the page always starts with track 0 (the BGM).
const MINI_PLAYER_LAST_TRACK_KEY = "miniPlayerLastTrack";
const MINI_PLAYER_LAST_TRACK_TTL_MS = 60 * 60 * 1000; // 1 hour

let miniPlayerTracks = [];
let miniPlayerCurrentIndex = -1;
let miniPlayerShuffleEnabled = true;
// Night-sky scrollbar overlay for the playlist panel (see
// buildPlaylistScrollbar below); null when the playlist failed to load.
let miniPlayerPlaylistScrollbar = null;

const miniPlayerAudio = document.getElementById("mini-player-audio");
const miniPlayerVolumeButton = document.getElementById(
  "mini-player-volume-button"
);
const miniPlayerPrevBtn = document.getElementById("mini-player-prev");
const miniPlayerPlayPauseBtn = document.getElementById(
  "mini-player-play-pause"
);
const miniPlayerNextBtn = document.getElementById("mini-player-next");
const miniPlayerShuffleBtn = document.getElementById("mini-player-shuffle");
const miniPlayerSeek = document.getElementById("mini-player-seek");
const miniPlayerVolumeInput = document.getElementById(
  "mini-player-volume-input"
);
const miniPlayerPlaylistToggle = document.getElementById(
  "mini-player-playlist-toggle"
);
const miniPlayerPlaylist = document.getElementById("mini-player-playlist");
const miniPlayerNow = document.getElementById("mini-player-now");
const miniPlayerNowText = document.getElementById("mini-player-now-text");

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

// Audible autoplay can be blocked until a user gesture. We never fall back to
// muted playback (the player must default to unmuted), so when blocked the
// audio just stays paused; the gesture unlock listener registered on init
// retries on the first pointerdown/keydown and starts it audibly.
function playMusic() {
  const attempt = miniPlayerAudio.play();
  if (attempt && typeof attempt.catch === "function") {
    attempt.catch(() => {
      // Blocked by the autoplay policy: stays paused until a gesture unlocks it.
    });
  }
}

// First pointerdown/keydown anywhere unmutes and resumes playback, so interacting
// with the page starts the music. Exception: a gesture aimed at the play/pause
// or volume (mute) button must NOT touch playback here - those clicks' own
// toggle handlers manage the state, and acting on the pointerdown too would
// flip state twice for the same click (play -> pause, or unmute -> re-mute).
function registerGestureUnlock() {
  if (gestureUnlockRegistered) return;
  gestureUnlockRegistered = true;
  const unlock = (event) => {
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
    gestureUnlockRegistered = false;
    const target = event.target;
    const onOwnControl =
      target instanceof Element &&
      target.closest("#mini-player-play-pause, #mini-player-volume-button");
    if (onOwnControl) return;
    miniPlayerAudio.muted = false;
    if (miniPlayerAudio.paused) playMusic();
  };
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });
}

function formatMiniPlayerTrack(track) {
  return `${track.artist} - ${track.title}`;
}

// Random track index avoiding an immediate repeat; with a single track it just
// returns 0.
function pickShuffleIndex() {
  if (miniPlayerTracks.length <= 1) return 0;
  let index = miniPlayerCurrentIndex;
  while (index === miniPlayerCurrentIndex) {
    index = Math.floor(Math.random() * miniPlayerTracks.length);
  }
  return index;
}

// Index to start with on page load: the remembered track if it was played in
// the last hour and still exists in the playlist, otherwise track 0.
function getInitialTrackIndex() {
  try {
    const raw = localStorage.getItem(MINI_PLAYER_LAST_TRACK_KEY);
    if (!raw) return 0;
    const saved = JSON.parse(raw);
    if (
      typeof saved.ts !== "number" ||
      Date.now() - saved.ts > MINI_PLAYER_LAST_TRACK_TTL_MS
    ) {
      return 0;
    }
    const index = miniPlayerTracks.findIndex(
      (track) => track.src === saved.src
    );
    return index === -1 ? 0 : index;
  } catch {
    return 0;
  }
}

function saveLastPlayedTrack(track) {
  try {
    localStorage.setItem(
      MINI_PLAYER_LAST_TRACK_KEY,
      JSON.stringify({ src: track.src, ts: Date.now() })
    );
  } catch {
    // Storage unavailable (private mode etc.): last-played memory is optional.
  }
}

// Marquee-scroll the now-playing line when the track name overflows the panel.
// The overflow distance and duration are handed to the CSS animation via
// custom properties; reduced-motion users keep the plain ellipsis.
function updateMiniPlayerNowScroll() {
  miniPlayerNowText.classList.remove("scrolling");
  const overflow = miniPlayerNowText.scrollWidth - miniPlayerNow.clientWidth;
  if (
    overflow <= 0 ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }
  const duration = Math.min(20, Math.max(4, overflow / 20));
  miniPlayerNowText.style.setProperty(
    "--mini-player-now-scroll-distance",
    `-${overflow}px`
  );
  miniPlayerNowText.style.setProperty(
    "--mini-player-now-scroll-duration",
    `${duration}s`
  );
  void miniPlayerNowText.offsetWidth; // restart the animation
  miniPlayerNowText.classList.add("scrolling");
}

function updateMiniPlayerPlayPause() {
  const paused = miniPlayerAudio.paused;
  miniPlayerPlayPauseBtn.textContent = paused ? "▶" : "⏸";
  miniPlayerPlayPauseBtn.setAttribute("aria-label", paused ? "Play" : "Pause");
}

// Mute button: icon + aria-pressed follow the audio element's muted state,
// whatever set it (click or the gesture unlock).
function updateMiniPlayerVolumeButton() {
  const muted = miniPlayerAudio.muted;
  miniPlayerVolumeButton.textContent = muted ? "🔇" : "🔊";
  miniPlayerVolumeButton.setAttribute("aria-pressed", String(muted));
  miniPlayerVolumeButton.setAttribute("aria-label", muted ? "Unmute" : "Mute");
}

// The page hides native scrollbars everywhere in favour of the DOM overlay
// built by js/scrollbar-cat.js; the playlist panel gets the same treatment so
// both scrollbars look identical across engines. The overlay reuses the
// .night-scrollbar* classes (starry track, glowing thumb, moon, cat); the
// .mini-player-playlist-scrollbar modifier in style.css swaps the fixed edge
// placement for absolute inside the playlist wrap.
function buildPlaylistScrollbar() {
  const wrap = document.querySelector(".mini-player-playlist-wrap");
  if (!wrap) return null;

  const overlay = document.createElement("div");
  overlay.className = "night-scrollbar mini-player-playlist-scrollbar";
  overlay.setAttribute("aria-hidden", "true");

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

  overlay.append(track, moon, thumb, cat);
  wrap.appendChild(overlay);
  return { overlay, thumb, cat };
}

// Mirrors the page scrollbar's geometry (js/scrollbar-cat.js): thumb height
// tracks the visible/content ratio, thumb + cat follow the scroll position.
function updatePlaylistScrollbar() {
  if (!miniPlayerPlaylistScrollbar) return;
  const { overlay, thumb, cat } = miniPlayerPlaylistScrollbar;
  // Compact form (playlist collapsed): hide the whole overlay, otherwise the
  // track border, moon and cat bleed through at zero height. The ResizeObserver
  // on the list fires when it is revealed/hidden (toggle, hover, viewport),
  // so this stays in sync without extra listeners.
  if (miniPlayerPlaylist.clientHeight === 0) {
    overlay.style.display = "none";
    return;
  }
  overlay.style.display = "";
  const scrollHeight = miniPlayerPlaylist.scrollHeight;
  const maxScroll = scrollHeight - miniPlayerPlaylist.clientHeight;
  const ratio = maxScroll > 0 ? miniPlayerPlaylist.scrollTop / maxScroll : 0;

  const trackH = overlay.clientHeight;
  const visibleRatio =
    scrollHeight > 0 ? miniPlayerPlaylist.clientHeight / scrollHeight : 0;
  const thumbH = Math.max(40, trackH * visibleRatio);
  thumb.style.height = `${thumbH}px`;
  thumb.style.top = `${ratio * (trackH - thumbH)}px`;

  const catH = cat.offsetHeight || 20;
  const catTop = ratio * trackH - catH / 2;
  cat.style.top = `${Math.min(Math.max(catTop, -catH / 2), trackH - catH / 2)}px`;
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
  miniPlayerNowText.textContent = formatMiniPlayerTrack(track);
  saveLastPlayedTrack(track);
  updateMiniPlayerNowScroll();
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
    miniPlayerVolumeButton,
    miniPlayerPrevBtn,
    miniPlayerPlayPauseBtn,
    miniPlayerNextBtn,
    miniPlayerShuffleBtn,
    miniPlayerSeek
  ].forEach((control) => {
    if (control) control.disabled = true;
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

  // Night-sky scrollbar overlay for the playlist panel (same look as the
  // page scrollbar); scroll + ResizeObserver keep the thumb in sync when the
  // panel is revealed/hidden or the viewport changes.
  miniPlayerPlaylistScrollbar = buildPlaylistScrollbar();
  if (miniPlayerPlaylistScrollbar) {
    miniPlayerPlaylist.addEventListener("scroll", updatePlaylistScrollbar, {
      passive: true
    });
    if ("ResizeObserver" in window) {
      new ResizeObserver(updatePlaylistScrollbar).observe(miniPlayerPlaylist);
    }
    updatePlaylistScrollbar();
  }

  // Start with the track remembered from the last hour, else track 0 (the
  // BGM, always the default first song). Loaded without autoplay so the
  // player shows it as the current track, then hand over to the autoplay
  // policy.
  loadMiniPlayerTrack(getInitialTrackIndex(), false);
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
  updateMiniPlayerVolumeButton();

  // Mute/unmute toggle; volumechange keeps the icon in sync no matter what
  // muted the audio element.
  miniPlayerVolumeButton.addEventListener("click", () => {
    miniPlayerAudio.muted = !miniPlayerAudio.muted;
    updateMiniPlayerVolumeButton();
  });
  miniPlayerAudio.addEventListener(
    "volumechange",
    updateMiniPlayerVolumeButton
  );

  miniPlayerPlayPauseBtn.addEventListener("click", () => {
    if (miniPlayerAudio.paused) {
      playMusic();
    } else {
      miniPlayerAudio.pause();
    }
  });

  // Shuffle (on by default) swaps sequential next/prev for a random pick.
  miniPlayerShuffleBtn.addEventListener("click", () => {
    miniPlayerShuffleEnabled = !miniPlayerShuffleEnabled;
    miniPlayerShuffleBtn.setAttribute(
      "aria-pressed",
      String(miniPlayerShuffleEnabled)
    );
  });

  // Prev/next preserve the current playing state (wrap around; random pick
  // while shuffling).
  miniPlayerPrevBtn.addEventListener("click", () => {
    const target = miniPlayerShuffleEnabled
      ? pickShuffleIndex()
      : miniPlayerCurrentIndex - 1;
    loadMiniPlayerTrack(target, !miniPlayerAudio.paused);
  });
  miniPlayerNextBtn.addEventListener("click", () => {
    const target = miniPlayerShuffleEnabled
      ? pickShuffleIndex()
      : miniPlayerCurrentIndex + 1;
    loadMiniPlayerTrack(target, !miniPlayerAudio.paused);
  });

  miniPlayerAudio.addEventListener("play", updateMiniPlayerPlayPause);
  miniPlayerAudio.addEventListener("pause", updateMiniPlayerPlayPause);
  miniPlayerAudio.addEventListener("ended", () => {
    const target = miniPlayerShuffleEnabled
      ? pickShuffleIndex()
      : miniPlayerCurrentIndex + 1;
    loadMiniPlayerTrack(target, true);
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

  // Wheel over the volume button or the volume bar adjusts volume instead of
  // scrolling the page. Line-mode deltas (Firefox) are normalized to a pixel
  // scale so one notch feels the same on every browser; magnitude scales with
  // scroll effort.
  const handleVolumeWheel = (event) => {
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
  };
  miniPlayerVolumeInput.addEventListener("wheel", handleVolumeWheel, {
    passive: false
  });
  miniPlayerVolumeButton.addEventListener("wheel", handleVolumeWheel, {
    passive: false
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

  // The marquee overflow depends on the panel width, which changes with the
  // viewport.
  window.addEventListener("resize", updateMiniPlayerNowScroll);
}

document.addEventListener("DOMContentLoaded", initMiniPlayer);
