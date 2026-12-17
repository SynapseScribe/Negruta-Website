const catFacts = [
  "Cats can make over 100 different sounds.",
  "A group of cats is called a clowder.",
  "Cats spend about 70% of their lives sleeping.",
  "Cats have a special organ that allows them to 'taste' scents.",
  "Every cat's nose print is unique, much like a human fingerprint.",
  "Cats can jump up to six times their length.",
  "A cat's hearing is much more acute than a human's.",
  "Cats have a third eyelid called the nictitating membrane.",
  "Most cats are lactose intolerant.",
  "Cats use their whiskers to navigate in the dark.",
  "Cats can rotate their ears 180 degrees.",
  "A cat's brain is similar to a human's in terms of structure.",
  "Cats have five toes on their front paws and four on their back paws.",
  "Some cats are polydactyl, meaning they have more than the usual number of toes.",
  "The first cat in space was French (Félicette).",
  "Cats can run up to 30 mph.",
  "A cat's purr frequency can help improve bone density and heal tendons.",
  "Most cats only meow at humans, not other cats.",
  "Cats have a powerful sense of balance thanks to their inner ear.",
  "Ancient Egyptians worshipped cats as symbols of grace and protection.",
  "Some cats are allergic to certain plants like lilies.",
  "A cat's heart beats 110 to 140 times per minute.",
  "Cats can't taste sweetness.",
  "A cat's tongue is rough because of tiny spines called papillae.",
  "Cats can see in light six times weaker than humans need.",
  "The oldest known pet cat was found in a 9,500-year-old grave on Cyprus.",
  "Cats can't see directly under their nose.",
  "Cats dream just like humans do.",
  "Cats have scent glands on their cheeks, paws, and tail.",
  "A cat's whiskers are as wide as its body.",
  "Cats can walk without putting all four paws down at once.",
  "Cats can recognize their owner's voice but pretend not to.",
  "A cat's eyes can't focus underwater.",
  "The world's largest cat measured 48.5 inches long.",
  "A cat's stomach is only about the size of a walnut.",
  "A cat's kneading behavior comes from kittenhood nursing.",
  "Cats have 20 different muscles controlling each ear.",
  "The most popular cat name worldwide is Luna.",
  "Cats can't bark, but there's a barking cat breed.",
  "A cat's eyes are three times more sensitive to light than human eyes.",
  "Cats have a special reflex where they arch their back when startled.",
  "A cat's eyes open the moment it is born.",
  "Cats can change their meow pitch to manipulate humans.",
  "The domestic cat is the only pet not descended from a wild species.",
  "Cats sweat through the pads of their paws.",
  "A cat can spend 12 to 16 hours a day sleeping.",
  "Cats have a higher pain tolerance than most animals.",
  "A cat's tail is used for communication and balance.",
  "Cats can detect pheromones from other cats.",
  "The first cartoon cat was Felix, created in 1919.",
  "Cats have a wider field of vision than humans at 200 degrees.",
  "A cat's jaw cannot move sideways.",
  "Cats were banned in France during the Black Death because they were thought to be witches.",
  "A cat can absorb vitamin D from sunlight through its skin.",
  "Cats have a special collarbone that helps them land on their feet.",
  "The average cat has 230 bones, more than humans.",
  "Cats can smell well enough to detect illness in their owners.",
  "A kitten's eyes turn blue within days of birth.",
  "Cats have been domesticated for about 10,000 years.",
  "A cat's memory lasts three times longer than a dog's.",
  "Cats have a unique walking style called pacing.",
  "The fastest domestic cat can reach 48 km/h.",
  "Cats can walk on all fours without all paws touching the ground simultaneously.",
  "A cat's nose is designed to pick up scents better than humans.",
  "Cats have a higher blood pressure than humans.",
  "The Russian Blue breed has green eyes and silver fur.",
  "Cats can be left-handed or right-pawed.",
  "A cat's purr can reach frequencies between 25 and 150 Hertz.",
  "Cats have over 130 recognized breeds worldwide.",
  "Cats can't see the color red.",
  "A cat's ears have 32 muscles each.",
  "Cats have a natural instinct to bury their waste.",
  "A cat's vocal cords can produce a sound called chirping.",
  "Cats have a higher metabolic rate than dogs.",
  "The Siamese cat was once considered sacred in Thailand.",
  "Cats can detect subtle changes in human emotions.",
  "A cat's nose can distinguish over 200 different scents.",
  "Cats have a natural fear of cucumbers due to their snake-like appearance.",
  "A cat's whiskers help it determine if it can fit through a space.",
  "Cats have a special bone in their ear called the stylohyoid.",
  "The Persian cat is one of the oldest known breeds.",
  "Cats can hear ultrasonic frequencies that humans cannot.",
  "A cat's eyes reflect green, gold, or blue in the dark.",
  "Cats have a natural ability to self-medicate with certain plants.",
  "A cat's kneading is called making biscuits.",
  "Cats can live up to 20 years with proper care.",
  "A cat's tail position reveals its mood.",
  "Cats have a stronger immune system than most mammals.",
  "The Maine Coon is the largest domesticated cat breed.",
  "Cats can rotate their ears independently.",
  "A cat's nose pad is used for scent marking.",
  "Cats have a natural instinct to climb high places.",
  "A cat's saliva has antibacterial properties.",
  "Cats can sense weather changes before they happen.",
  "The average domestic cat weighs between 8 to 10 pounds.",
  "Cats have a natural reflex to groom themselves after eating.",
  "A cat's eyes are positioned to give excellent depth perception.",
  "Cats can survive falls from great heights due to their righting reflex.",
  "A cat's favorite temperature range is between 80 to 86 degrees Fahrenheit.",
  "Cats have been depicted in art for thousands of years.",
  "Cats can produce over 15 types of vocalizations.",
  "A cat's eyes contain 200,000 rods per square millimeter for night vision.",
  "Cats were considered sacred by the Vikings and traveled with them on ships.",
  "A cat's brain is 90% similar to a human brain.",
  "Cats have a unique ability to slow their heart rate when resting."
];

let currentBubble = null;
let bubbleTimeout = null;

function showCatFact(catElement, fact) {
  if (bubbleTimeout) {
    clearTimeout(bubbleTimeout);
    bubbleTimeout = null;
  }

  if (currentBubble) {
    const oldBubble = currentBubble;
    currentBubble = null;
    oldBubble.classList.add("cat-fact-bubble-fade-out");
    setTimeout(() => {
      if (oldBubble.parentNode) {
        oldBubble.remove();
      }
    }, 400);
  }

  const bubble = document.createElement("div");
  bubble.className = "cat-fact-bubble";
  bubble.setAttribute("role", "status");
  bubble.setAttribute("aria-live", "polite");
  bubble.textContent = `🐾 ${fact}`;

  const rect = catElement.getBoundingClientRect();
  const bubbleWidth = 280;
  let left = rect.left + rect.width / 2 - bubbleWidth / 2;
  let top = rect.top - 10;

  left = Math.max(10, Math.min(left, window.innerWidth - bubbleWidth - 10));

  bubble.style.left = `${left}px`;
  bubble.style.top = `${top}px`;

  document.body.appendChild(bubble);
  currentBubble = bubble;

  requestAnimationFrame(() => {
    bubble.classList.add("cat-fact-bubble-visible");
  });

  bubbleTimeout = setTimeout(() => {
    const fadingBubble = currentBubble;
    currentBubble = null;
    fadingBubble.classList.add("cat-fact-bubble-fade-out");
    setTimeout(() => {
      if (fadingBubble.parentNode) {
        fadingBubble.remove();
      }
    }, 400);
    bubbleTimeout = null;
  }, 3000);
}

const floatingCats = document.querySelectorAll(".floating-cats span");

if (floatingCats.length > 0) {
  const shuffledFacts = [...catFacts].sort(() => Math.random() - 0.5);
  let factIndex = 0;

  // Give each cat its own cell in a viewport-sized grid so cats can never
  // overlap each other, even on small screens. Random jitter within the
  // cell keeps the placement looking organic.
  function placeCats() {
    const count = floatingCats.length;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Minimum cell width: comfortably fits the 2.5rem emoji glyphs (~40-48px).
    // Rows follow from the cat count, so cells are always at least ~96px tall
    // on real devices - plenty of room for a 48px glyph.
    const minCellW = 120;
    const cols = Math.max(1, Math.min(count, Math.floor(vw / minCellW)));
    const rows = Math.max(1, Math.ceil(count / cols));
    const cellW = vw / cols;
    const cellH = vh / rows;
    const catSize = 48; // generous estimate of an emoji's width/height

    floatingCats.forEach((cat, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const jitterX = Math.random() * Math.max(0, cellW - catSize);
      const jitterY = Math.random() * Math.max(0, cellH - catSize);
      cat.style.left = `${col * cellW + jitterX}px`;
      cat.style.top = `${row * cellH + jitterY}px`;
    });
  }

  placeCats();

  // Re-place cats when the viewport width changes (e.g. phone rotation).
  // Height-only changes (mobile address bar show/hide) are ignored.
  let lastWidth = window.innerWidth;
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(placeCats, 200);
  });

  floatingCats.forEach((cat) => {
    const myFact = shuffledFacts[factIndex % shuffledFacts.length];
    factIndex++;

    cat.addEventListener("click", () => {
      showCatFact(cat, myFact);
    });
    cat.style.cursor = "pointer";
  });
}
