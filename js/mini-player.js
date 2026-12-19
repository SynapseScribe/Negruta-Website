// Mini audio player (#87): fixed bottom-right jukebox for the local playlist.
// Playlist data: assets/lists/playlist.json (array of mp3 path strings).
// Shuffle (on by default) builds a shuffled queue of every track at page load
// (#89): next/prev walk the queue, so "previous" is a genuine previous song
// and no-immediate-repeat is inherent. The now playing line scrolls like a
// marquee when the name overflows; the last played track is remembered in
// localStorage for 1 hour (otherwise the page always starts with track 0).
// Crossfade (#89): track changes crossfade with an equal-power curve -
// MINI_PLAYER_CROSSFADE_MS (10s) for auto-advance, a quick fade for manual
// next/prev. Track 0 no longer loops forever: it ends once and the playlist
// continues (it is no longer a special looping BGM).
// Consolidated music module (absorbs the retired js/bgm.js): the player is the
// only music element on the page. Video coordination + window.bgmVideoState
// (used by js/christmas-player.js) live here too: videos playing pause the
// music, all stopped resumes it.
// Autoplay policy: browsers block audible autoplay until a user gesture. The
// player always defaults to UNMUTED: if audible autoplay is blocked on load,
// playback simply stays paused until the first pointerdown/keydown anywhere
// (e.g. a click on the page background), which starts it audibly. Hover is
// NOT a user-activation gesture, so it cannot unlock audible playback.

const MINI_PLAYER_PLAYLIST_URL = "assets/lists/playlist.json";
// Last-played memory: on reload resume the remembered track for 1 hour, after
// expiry (or first ever visit) the page always starts with track 0.
const MINI_PLAYER_LAST_TRACK_KEY = "miniPlayerLastTrack";
const MINI_PLAYER_LAST_TRACK_TTL_MS = 60 * 60 * 1000; // 1 hour
// #89: auto-advance crossfade and quick manual-cut fade durations.
const MINI_PLAYER_CROSSFADE_MS = 10000;
const MINI_PLAYER_MANUAL_FADE_MS = 400;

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

let miniPlayerTracks = [];
let miniPlayerCurrentIndex = -1;

// --- dual-deck playback state (#89) ---
// A deck is { audio, gain }: gain is the crossfade fade gain (always 1 except
// during a fade). The user-facing volume lives separately in
// miniPlayerUserVolume; effective element volume = userVolume * gain, so fade
// animation never clobbers the user's volume setting.
let miniPlayerActiveDeck = null;
let miniPlayerStandbyDeck = null;
let miniPlayerUserVolume = 1;
let miniPlayerFade = null; // { fromDeck, toDeck, startedAt, durationMs } | null
let miniPlayerQueue = []; // track indices in play order
let miniPlayerQueuePos = 0;
let miniPlayerShuffleEnabled = true;
// Night-sky scrollbar overlay for the playlist panel (see
// buildPlaylistScrollbar below); null when the playlist failed to load.
let miniPlayerPlaylistScrollbar = null;

// --- video coordination + autoplay policy (consolidated from js/bgm.js) ---
let activeVideos = 0;
let gestureUnlockRegistered = false;

function onVideoStart() {
  activeVideos++;
  if (activeVideos === 1) pauseMusic();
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
  if (!miniPlayerActiveDeck) return;
  const attempt = miniPlayerActiveDeck.audio.play();
  if (attempt && typeof attempt.catch === "function") {
    attempt.catch(() => {
      // Blocked by the autoplay policy: stays paused until a gesture unlocks it.
    });
  }
}

// Pause both decks and abort any in-flight fade (video coordination, pause
// button). The fade state is dropped; when playback resumes near a track end,
// the fade window re-opens from scratch.
function pauseMusic() {
  cancelFade();
  if (miniPlayerActiveDeck) miniPlayerActiveDeck.audio.pause();
  if (miniPlayerStandbyDeck) miniPlayerStandbyDeck.audio.pause();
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
    setMiniPlayerMuted(false);
    if (miniPlayerActiveDeck && miniPlayerActiveDeck.audio.paused) playMusic();
  };
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });
}

// --- volume helpers (#89) ---
// Effective volume = user volume * fade gain, clamped to [0, 1]. All volume
// paths (slider, wheel, crossfade) route through here.
function applyDeckVolume(deck) {
  if (!deck) return;
  deck.audio.volume = Math.min(
    1,
    Math.max(0, miniPlayerUserVolume * deck.gain)
  );
}

function setMiniPlayerUserVolume(value) {
  miniPlayerUserVolume = Math.min(1, Math.max(0, value));
  applyDeckVolume(miniPlayerActiveDeck);
  applyDeckVolume(miniPlayerStandbyDeck);
}

function setMiniPlayerMuted(muted) {
  if (!miniPlayerActiveDeck) return;
  miniPlayerActiveDeck.audio.muted = muted;
  if (miniPlayerStandbyDeck) miniPlayerStandbyDeck.audio.muted = muted;
}

// Display label: the mp3 filename without its extension (the playlist is just
// paths, so the filename IS the track name).
function formatMiniPlayerTrack(src) {
  const filename = src.replace(/^.*[\\/]/, "");
  return filename.replace(/\.mp3$/i, "");
}

// --- shuffle queue (#89) ---
// Shuffle builds a Fisher-Yates permutation of every track index; sequential
// mode uses the natural order. next/prev just walk the queue (wrapping both
// ways), so previous is a real previous song and a track never repeats back to
// back. Toggling shuffle rebuilds the queue with the current track pinned at
// the pointer, so playback continues seamlessly.
function rebuildQueue() {
  const indices = miniPlayerTracks.map((_, index) => index);
  if (miniPlayerShuffleEnabled) {
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
  }
  miniPlayerQueue = indices;
  const pos = miniPlayerQueue.indexOf(miniPlayerCurrentIndex);
  miniPlayerQueuePos = pos === -1 ? 0 : pos;
}

// --- crossfade engine (#89) ---
// Two <audio> decks: the active one is audible at gain 1, the standby holds the
// upcoming track. beginFade ramps outgoing cos(t*PI/2), incoming sin(t*PI/2)
// over durationMs (equal power = constant perceived loudness); at completion
// the decks swap roles. cancelFade drops an in-flight fade and restores gains.
function createDeck(audioEl) {
  const deck = { audio: audioEl, gain: 1 };
  audioEl.addEventListener("timeupdate", () => onDeckTimeupdate(deck));
  audioEl.addEventListener("play", updateMiniPlayerPlayPause);
  audioEl.addEventListener("pause", updateMiniPlayerPlayPause);
  audioEl.addEventListener("ended", () => onDeckEnded(deck));
  audioEl.addEventListener("error", () => onDeckError(deck));
  return deck;
}

function beginFade(toDeck, durationMs) {
  miniPlayerFade = {
    fromDeck: miniPlayerActiveDeck,
    toDeck,
    startedAt: performance.now(),
    durationMs: Math.max(1, durationMs)
  };
  requestAnimationFrame(stepFade);
}

function stepFade(now) {
  const fade = miniPlayerFade;
  if (!fade) return;
  const t = Math.min(1, (now - fade.startedAt) / fade.durationMs);
  fade.fromDeck.gain = Math.cos((t * Math.PI) / 2);
  fade.toDeck.gain = Math.sin((t * Math.PI) / 2);
  applyDeckVolume(fade.fromDeck);
  applyDeckVolume(fade.toDeck);
  if (t >= 1) {
    finishFade();
    return;
  }
  requestAnimationFrame(stepFade);
}

function finishFade() {
  const fade = miniPlayerFade;
  miniPlayerFade = null;
  if (!fade) return;
  fade.fromDeck.gain = 1;
  fade.toDeck.gain = 1;
  applyDeckVolume(fade.fromDeck);
  applyDeckVolume(fade.toDeck);
  fade.fromDeck.audio.pause();
  miniPlayerActiveDeck = fade.toDeck;
  miniPlayerStandbyDeck = fade.fromDeck;
  updateMiniPlayerPlayPause();
}

function cancelFade() {
  miniPlayerFade = null;
  if (miniPlayerActiveDeck) miniPlayerActiveDeck.gain = 1;
  if (miniPlayerStandbyDeck) miniPlayerStandbyDeck.gain = 1;
  applyDeckVolume(miniPlayerActiveDeck);
  applyDeckVolume(miniPlayerStandbyDeck);
}

// Load trackIndex onto the standby deck and crossfade into it over fadeMs.
// Setting .src resets the standby's position to 0, so the incoming track always
// starts from its beginning; the fade overlap is exactly fadeMs long.
function crossfadeTo(trackIndex, fadeMs) {
  const standby = miniPlayerStandbyDeck;
  if (!standby) return;
  standby.audio.src = miniPlayerTracks[trackIndex].src;
  standby.gain = 0;
  applyDeckVolume(standby);
  const attempt = standby.audio.play();
  if (attempt && typeof attempt.catch === "function") {
    attempt.catch(() => {
      // Standby playback blocked: keep the current track, drop the fade.
      cancelFade();
    });
  }
  beginFade(standby, fadeMs);
}

// --- deck event handlers (#89) ---
// Seek bar follows whichever deck is active; the active deck also opens the
// crossfade window MINI_PLAYER_CROSSFADE_MS before its end.
function onDeckTimeupdate(deck) {
  if (deck !== miniPlayerActiveDeck) return;
  const duration = deck.audio.duration;
  if (Number.isFinite(duration) && duration > 0) {
    miniPlayerSeek.value = String((deck.audio.currentTime / duration) * 100);
    if (
      !miniPlayerFade &&
      miniPlayerTracks.length > 1 &&
      (duration - deck.audio.currentTime) * 1000 <= MINI_PLAYER_CROSSFADE_MS
    ) {
      beginAutoAdvance();
    }
  }
}

// Auto-advance: the active track entered its crossfade window - walk the queue
// one step and crossfade into the next track over the full duration.
function beginAutoAdvance() {
  if (miniPlayerTracks.length <= 1) return;
  const nextPos = (miniPlayerQueuePos + 1) % miniPlayerQueue.length;
  playQueuePos(nextPos, { fadeMs: MINI_PLAYER_CROSSFADE_MS });
}

// A track ended without a fade in flight (seeked to the end, unknown duration,
// standby load failed): fall back to the queue walk with a hard cut, like the
// pre-#89 player did.
function onDeckEnded(deck) {
  if (deck !== miniPlayerActiveDeck) return;
  if (miniPlayerFade) return; // finishFade swaps decks; its own timeupdate continues
  playQueuePos(miniPlayerQueuePos + 1, { fadeMs: 0 });
}

// A deck failed to load: the active deck keeps the old behavior (warn + sync
// the play/pause icon); a standby failure just cancels the fade so the current
// track keeps playing (the ended fallback then skips past the bad track).
function onDeckError(deck) {
  if (deck === miniPlayerActiveDeck) {
    console.warn(`Mini player failed to load: ${deck.audio.src}`);
    updateMiniPlayerPlayPause();
    return;
  }
  console.warn(`Mini player standby failed to load: ${deck.audio.src}`);
  cancelFade();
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
  const paused = !miniPlayerActiveDeck || miniPlayerActiveDeck.audio.paused;
  miniPlayerPlayPauseBtn.textContent = paused ? "▶" : "⏸";
  miniPlayerPlayPauseBtn.setAttribute("aria-label", paused ? "Play" : "Pause");
}

// Mute button: icon + aria-pressed follow the active audio element's muted
// state, whatever set it (click or the gesture unlock).
function updateMiniPlayerVolumeButton() {
  const muted = !miniPlayerActiveDeck || miniPlayerActiveDeck.audio.muted;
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
  cat.style.top = `${Math.min(Math.max(catTop, -catH / 2), trackH - catH)}px`;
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
    const index = miniPlayerTracks.indexOf(saved.src);
    return index === -1 ? 0 : index;
  } catch {
    return 0;
  }
}

function saveLastPlayedTrack(track) {
  try {
    localStorage.setItem(
      MINI_PLAYER_LAST_TRACK_KEY,
      JSON.stringify({ src: track, ts: Date.now() })
    );
  } catch {
    // Storage unavailable (private mode etc.): last-played memory is optional.
  }
}

// Record a track as the current one: index, now-playing marquee, highlight,
// last-played memory. Playback itself is handled by the caller (hard load or
// crossfade).
function setMiniPlayerCurrentTrack(trackIndex) {
  miniPlayerCurrentIndex = trackIndex;
  const track = miniPlayerTracks[trackIndex];
  miniPlayerNowText.textContent = formatMiniPlayerTrack(track);
  saveLastPlayedTrack(track);
  updateMiniPlayerNowScroll();
  highlightMiniPlayerTrack();
}

// Move the queue pointer to newPos (wrapping both ways) and play that track.
// fadeMs > 0 crossfades from the current track (quick fade for manual jumps);
// fadeMs === 0 or paused playback hard-loads onto the active deck (old
// behavior). Playlist clicks force playback even when paused, like before.
function playQueuePos(newPos, { fadeMs = MINI_PLAYER_MANUAL_FADE_MS } = {}) {
  if (miniPlayerTracks.length === 0) return;
  const len = miniPlayerQueue.length;
  miniPlayerQueuePos = ((newPos % len) + len) % len;
  const trackIndex = miniPlayerQueue[miniPlayerQueuePos];
  setMiniPlayerCurrentTrack(trackIndex);

  const wasPlaying = miniPlayerActiveDeck && !miniPlayerActiveDeck.audio.paused;
  if (wasPlaying && fadeMs > 0 && len > 1) {
    crossfadeTo(trackIndex, fadeMs);
    return;
  }
  // Hard load onto the active deck (paused playback, single track, or fadeMs 0).
  const active = miniPlayerActiveDeck;
  if (!active) return;
  active.gain = 1;
  applyDeckVolume(active);
  active.audio.src = miniPlayerTracks[trackIndex];
  if (wasPlaying) {
    const attempt = active.audio.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch((error) => console.log("Mini player play failed:", error));
    }
  }
}

function renderMiniPlayerPlaylist() {
  miniPlayerPlaylist.innerHTML = "";
  miniPlayerTracks.forEach((track, index) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = formatMiniPlayerTrack(track);
    button.addEventListener("click", () => {
      // Playlist click: jump to that track's queue slot (so next/prev keep
      // working from there) and play it, crossfading when audio is playing.
      const pos = miniPlayerQueue.indexOf(index);
      playQueuePos(pos === -1 ? index : pos, {
        fadeMs: MINI_PLAYER_MANUAL_FADE_MS
      });
      if (miniPlayerActiveDeck && miniPlayerActiveDeck.audio.paused) {
        playMusic();
      }
    });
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
  // No playlist, no music, no bars: hide the visualizer row entirely.
  const visualizer = document.getElementById("mini-player-visualizer");
  if (visualizer) visualizer.hidden = true;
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

  // Dual-deck setup (#89): the existing element is deck A; deck B is created
  // off-DOM (audio elements play fine without DOM attachment).
  miniPlayerActiveDeck = createDeck(miniPlayerAudio);
  const standbyEl = document.createElement("audio");
  standbyEl.preload = "auto";
  miniPlayerStandbyDeck = createDeck(standbyEl);

  // Audio visualizer (js/audio-visualizer.js): tap BOTH deck elements so the
  // bars keep moving through crossfades. The module degrades to an empty
  // canvas if Web Audio is unavailable.
  if (typeof window.initMiniPlayerVisualizer === "function") {
    window.initMiniPlayerVisualizer([miniPlayerAudio, standbyEl]);
  }
  miniPlayerUserVolume = miniPlayerAudio.volume;
  rebuildQueue();

  // Start with the track remembered from the last hour, else track 0. Loaded
  // without autoplay so the player shows it as the current track, then hand
  // over to the autoplay policy.
  const initialIndex = getInitialTrackIndex();
  miniPlayerQueuePos = Math.max(0, miniPlayerQueue.indexOf(initialIndex));
  setMiniPlayerCurrentTrack(initialIndex);
  miniPlayerActiveDeck.audio.src = miniPlayerTracks[initialIndex];
  applyDeckVolume(miniPlayerActiveDeck);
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
    setMiniPlayerMuted(!miniPlayerActiveDeck.audio.muted);
    updateMiniPlayerVolumeButton();
  });
  miniPlayerAudio.addEventListener(
    "volumechange",
    updateMiniPlayerVolumeButton
  );

  miniPlayerPlayPauseBtn.addEventListener("click", () => {
    if (miniPlayerActiveDeck.audio.paused) {
      playMusic();
    } else {
      pauseMusic();
    }
  });

  // Shuffle (on by default) swaps the sequential queue for a shuffled one;
  // the current track stays pinned at the pointer.
  miniPlayerShuffleBtn.addEventListener("click", () => {
    miniPlayerShuffleEnabled = !miniPlayerShuffleEnabled;
    miniPlayerShuffleBtn.setAttribute(
      "aria-pressed",
      String(miniPlayerShuffleEnabled)
    );
    rebuildQueue();
  });

  // Prev/next walk the queue (wrap around both ways) with a quick fade while
  // playing; sequential mode simply has an unshuffled queue.
  miniPlayerPrevBtn.addEventListener("click", () => {
    playQueuePos(miniPlayerQueuePos - 1);
  });
  miniPlayerNextBtn.addEventListener("click", () => {
    playQueuePos(miniPlayerQueuePos + 1);
  });

  miniPlayerSeek.addEventListener("input", () => {
    const duration = miniPlayerActiveDeck.audio.duration;
    if (Number.isFinite(duration) && duration > 0) {
      miniPlayerActiveDeck.audio.currentTime =
        (Number(miniPlayerSeek.value) / 100) * duration;
    }
  });

  miniPlayerVolumeInput.addEventListener("input", () => {
    setMiniPlayerUserVolume(Number(miniPlayerVolumeInput.value));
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
      Math.max(0, miniPlayerUserVolume - Math.sign(event.deltaY) * step)
    );
    setMiniPlayerUserVolume(next);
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
