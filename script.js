// script.js

let breathCount = 0;
let breathThreshold = 12;
let breathButton = document.getElementById("breath-button");
let resetButton = document.getElementById("reset-button");
let messageContainer = document.getElementById("message-container");
let breathDisplay = document.getElementById("breath-count");
let isHolding = false;
let holdStart = 0;

resetButton.style.display = "none";

// Seeded random generator
function seededRandom(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

// Moon phase logic
function getMoonPhase() {
  const moonNames = [
    "new_moon", "waxing_crescent", "first_quarter", "waxing_gibbous",
    "full_moon", "waning_gibbous", "last_quarter", "waning_crescent"
  ];
  const now = new Date();
  const lp = 2551443; // lunar period in seconds
  const new_moon = new Date(1970, 0, 7, 20, 35, 0);
  const phase = ((now.getTime() - new_moon.getTime()) / 1000) % lp;
  const index = Math.floor((phase / lp) * moonNames.length);
  return moonNames[index];
}

function pickFromArray(array, seed) {
  const index = Math.floor(seededRandom(seed) * array.length);
  return array[index];
}

async function loadJSON(filename) {
  const response = await fetch(filename);
  return response.json();
}

async function displayMessage() {
  const now = new Date();
  const seed = now.getHours() + now.getDate();
  const moonPhase = getMoonPhase();

  try {
    const [lunarData, astroData, absurdData] = await Promise.all([
      loadJSON("lunar.json"),
      loadJSON("astrocart.json"),
      loadJSON("absurd.json")
    ]);

    const lunarMessages = lunarData[moonPhase]?.aligned || ["The moon is busy elsewhere."];
    const astroKeys = Object.keys(astroData);
    const astroKey = pickFromArray(astroKeys, seed + 1);
    const astroHint = astroData[astroKey].hint || "";
    const absurdMessage = pickFromArray(absurdData.absurd_reflections, seed + 2);

    const lunarLine = pickFromArray(lunarMessages, seed);
    const fullMessage = `${lunarLine}<br>${astroHint}<br>${absurdMessage}`;

    messageContainer.innerHTML = fullMessage;
    resetButton.style.display = "inline-block";
  } catch (e) {
    console.error("Failed to load messages:", e);
    messageContainer.innerHTML = "The cosmos sneezed. Try again.";
  }
}

function resetCycle() {
  breathCount = 0;
  breathDisplay.innerText = "";
  messageContainer.innerText = "Hold spacebar or tap & hold with each breath";
  resetButton.style.display = "none";
}

function handleBreathEvent(start) {
  if (start && !isHolding) {
    isHolding = true;
    holdStart = Date.now();
  } else if (!start && isHolding) {
    isHolding = false;
    const holdDuration = Date.now() - holdStart;
    if (holdDuration > 400) {
      breathCount++;
      breathDisplay.innerText = `Breaths: ${breathCount}`;
      if (breathCount >= breathThreshold) {
        displayMessage();
      }
    }
  }
}

// Mouse/touch
breathButton.addEventListener("mousedown", () => handleBreathEvent(true));
breathButton.addEventListener("mouseup", () => handleBreathEvent(false));
breathButton.addEventListener("touchstart", () => handleBreathEvent(true));
breathButton.addEventListener("touchend", () => handleBreathEvent(false));

// Keyboard
document.addEventListener("keydown", (e) => {
  if (e.code === "Space") handleBreathEvent(true);
});
document.addEventListener("keyup", (e) => {
  if (e.code === "Space") handleBreathEvent(false);
});

// Reset
resetButton.addEventListener("click", resetCycle);
