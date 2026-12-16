// One meow sound per cat (user decision): orange, white, gray.
const catJokeMeowSources = [
  "assets/audio/meow_sounds/dragon-studio-cartoon-kitten-meow-487668.mp3",
  "assets/audio/meow_sounds/dragon-studio-cartoon-cat-meow-487661.mp3",
  "assets/audio/meow_sounds/freesound_community-angry-cat-meow-82091.mp3"
];

let catJokePool = [];
const lastJokeIndexByCat = new Map();

// Offset rotation so consecutive clicks on the same cat never repeat a joke.
function pickJokeIndex(catIndex) {
  const count = catJokePool.length;
  if (count === 0) return -1;
  if (count === 1) return 0;
  const last = lastJokeIndexByCat.get(catIndex);
  if (last === undefined) {
    return Math.floor(Math.random() * count);
  }
  return (last + 1 + Math.floor(Math.random() * (count - 1))) % count;
}

function playCatMeow(catIndex) {
  const audio = new Audio(catJokeMeowSources[catIndex]);
  audio.play().catch((error) => console.log("Audio play failed:", error));
}

function showCatJoke(catIndex) {
  const index = pickJokeIndex(catIndex);
  if (index < 0) return;
  lastJokeIndexByCat.set(catIndex, index);

  const bubble = document.getElementById(`joke-bubble-${catIndex}`);
  if (!bubble) return;

  bubble.textContent = catJokePool[index].text;
  bubble.classList.remove("joke-bubble-pop");
  void bubble.offsetWidth; // force reflow to restart the pop animation
  bubble.classList.add("joke-bubble-pop");

  playCatMeow(catIndex);
}

async function initCatJokes() {
  const hotspots = document.querySelectorAll(".cat-hotspot");
  if (hotspots.length === 0) return;

  try {
    const res = await fetch("assets/lists/cat-jokes.json");
    if (!res.ok) throw new Error("Failed to load joke data");
    catJokePool = await res.json();

    hotspots.forEach((hotspot) => {
      hotspot.addEventListener("click", () => {
        showCatJoke(Number(hotspot.dataset.cat));
      });
    });
  } catch (error) {
    console.error("Failed to load cat jokes:", error);
  }
}

document.addEventListener("DOMContentLoaded", initCatJokes);
