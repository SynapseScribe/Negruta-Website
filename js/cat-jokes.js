// Meows are picked randomly from the shared pool: assets/lists/meow-sounds.json

let catJokePool = [];
let meowPool = [];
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

function playCatMeow() {
  if (meowPool.length === 0) return; // pool not loaded yet
  const audio = new Audio(
    meowPool[Math.floor(Math.random() * meowPool.length)]
  );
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

  playCatMeow();
}

async function initCatJokes() {
  const hotspots = document.querySelectorAll(".cat-hotspot");
  if (hotspots.length === 0) return;

  try {
    const [jokesRes, meowsRes] = await Promise.all([
      fetch("assets/lists/cat-jokes.json"),
      fetch("assets/lists/meow-sounds.json")
    ]);
    if (!jokesRes.ok) throw new Error("Failed to load joke data");
    if (!meowsRes.ok) throw new Error("Failed to load meow sounds");
    catJokePool = await jokesRes.json();
    meowPool = await meowsRes.json();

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
