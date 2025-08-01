let breathCount = 0;
let hasCompletedCycle = false;
let lastVisitTime = localStorage.getItem('lastVisitTime');
let breathStart = null;
let breathHeld = false;
let holdThreshold = 500; // Minimum hold duration in ms
let cooldownMinutes = 24;
const requiredBreaths = 12;

const messageContainer = document.getElementById("message-container");
const breathButton = document.getElementById("breath-button");
const breathCountDisplay = document.getElementById("breath-count");

let iching = {};
let astrocarto = {};
let lunarReflections = {};
let absurdReflections = [];

async function loadData() {
  try {
    const ichingResponse = await fetch('iching.json');
    iching = await ichingResponse.json();

    const astroResponse = await fetch('astrocarto.json');
    astrocarto = await astroResponse.json();

    const lunarResponse = await fetch('lunar.json');
    lunarReflections = await lunarResponse.json();

    const absurdResponse = await fetch('absurd.json');
    const absurdData = await absurdResponse.json();
    absurdReflections = absurdData.absurd_reflections || [];

    if (isCooldownActive()) {
      messageContainer.textContent = "Breath cycle completed. Come back later.";
      breathButton.disabled = true;
      breathCountDisplay.textContent = '';
    } else {
      messageContainer.textContent = "Hold spacebar or tap & hold with each breath";
      breathButton.disabled = false;
      breathCountDisplay.textContent = `Breaths: ${breathCount}/${requiredBreaths}`;
    }
  } catch (e) {
    messageContainer.textContent = "Error loading data.";
    breathButton.disabled = true;
    console.error(e);
  }
}

function isCooldownActive() {
  const now = Date.now();
  if (!lastVisitTime) return false;
  return (now - parseInt(lastVisitTime)) < cooldownMinutes * 60 * 1000;
}

function getSeed() {
  const now = new Date();
  return now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
}

function seededRandom(seed) {
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function getMoonPhase() {
  const now = new Date();
  const synodicMonth = 29.53058867;
  const newMoon = new Date('2000-01-06T18:14:00Z'); // known new moon
  const diff = now - newMoon;
  const days = diff / (1000 * 60 * 60 * 24);
  const phase = days % synodicMonth;

  if (phase < 1.84566) return 'new_moon';
  else if (phase < 5.53699) return 'waxing_crescent';
  else if (phase < 9.22831) return 'first_quarter';
  else if (phase < 12.91963) return 'waxing_gibbous';
  else if (phase < 16.61096) return 'full_moon';
  else if (phase < 20.30228) return 'waning_gibbous';
  else if (phase < 23.99361) return 'last_quarter';
  else return 'waning_crescent';
}

function pickMessage(messagesArray, seed) {
  const index = Math.floor(seededRandom(seed) * messagesArray.length);
  return messagesArray[index];
}

function pickObjectKey(obj, seed) {
  const keys = Object.keys(obj);
  const index = Math.floor(seededRandom(seed) * keys.length);
  return keys[index];
}

function pickAbsurdReflection(seed) {
  if (absurdReflections.length === 0) return "The universe is silent.";
  const index = Math.floor(seededRandom(seed) * absurdReflections.length);
  return absurdReflections[index];
}

function displayMessage() {
  const now = new Date();
  const seed = getSeed();
  const moonPhaseKey = getMoonPhase();

  // Pick I Ching entry
  const iChingKey = pickObjectKey(iching, seed);
  const iChingEntry = iching[iChingKey] || { name: "Unknown", direction: "" };
  const iChingMessage = `${iChingEntry.name}: ${iChingEntry.direction}`;

  // Pick Astrocarto entry
  const astroKey = pickObjectKey(astrocarto, seed + 2);
  const astroEntry = astrocarto[astroKey.toLowerCase()] || { hint: "The stars are quiet.", absurd: "" };
  const astroMessage = astroEntry.hint;

  // Lunar message (array of aligned messages)
  const lunarEntry = lunarReflections[moonPhaseKey];
  const lunarAligned = lunarEntry && lunarEntry.aligned ? pickMessage(lunarEntry.aligned, seed + 1) : "The moon is busy elsewhere.";

  // Absurd reflection
  const absurd = pickAbsurdReflection(seed + 3);

  messageContainer.innerHTML = `
    <div style="text-align:center; margin-bottom:8px;">${iChingMessage}</div>
    <div style="text-align:center; margin-bottom:8px;">${astroMessage}</div>
    <div style="text-align:center; margin-bottom:20px;">${lunarAligned}</div>
    <div style="text-align:center; font-style: italic; color: #555;">${absurd}</div>
  `;

  localStorage.setItem('lastVisitTime', now.getTime().toString());
  breathButton.disabled = true;
  breathCountDisplay.textContent = '';
}

function registerBreath() {
  if (isCooldownActive()) {
    messageContainer.textContent = "Try again after the next breath cycle.";
    breathButton.disabled = true;
    return;
  }

  breathCount++;
  breathCountDisplay.textContent = `Breaths: ${breathCount}/${requiredBreaths}`;

  if (breathCount >= requiredBreaths && !hasCompletedCycle) {
    hasCompletedCycle = true;
    displayMessage();
  }
}

function resetCycle() {
  breathCount = 0;
  hasCompletedCycle = false;
  messageContainer.textContent = "Hold spacebar or tap & hold with each breath";
  breathCountDisplay.textContent = `Breaths: ${breathCount}/${requiredBreaths}`;
  breathButton.disabled = false;
  lastVisitTime = null;
  localStorage.removeItem('lastVisitTime');
}

// Breath interaction (spacebar or button hold/tap)
breathButton.addEventListener('mousedown', () => {
  if (breathHeld || hasCompletedCycle) return;
  breathStart = Date.now();
  breathHeld = true;
});

breathButton.addEventListener('mouseup', () => {
  if (!breathHeld || hasCompletedCycle) return;
  const heldDuration = Date.now() - breathStart;
  breathHeld = false;
  if (heldDuration >= holdThreshold) registerBreath();
});

breathButton.addEventListener('touchstart', (e) => {
  e.preventDefault();
  if (breathHeld || hasCompletedCycle) return;
  breathStart = Date.now();
  breathHeld = true;
});

breathButton.addEventListener('touchend', () => {
  if (!breathHeld || hasCompletedCycle) return;
  const heldDuration = Date.now() - breathStart;
  breathHeld = false;
  if (heldDuration >= holdThreshold) registerBreath();
});

// Spacebar support
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !breathHeld && !hasCompletedCycle) {
    breathStart = Date.now();
    breathHeld = true;
    e.preventDefault();
  }
});

document.addEventListener('keyup', (e) => {
  if (e.code === 'Space' && breathHeld && !hasCompletedCycle) {
    const heldDuration = Date.now() - breathStart;
    breathHeld = false;
    if (heldDuration >= holdThreshold) registerBreath();
    e.preventDefault();
  }
});

// Reset button creation and event
const resetButton = document.createElement('button');
resetButton.id = 'reset-button';
resetButton.textContent = 'Reset Cycle';
resetButton.style.marginTop = '15px';
resetButton.style.padding = '8px 16px';
resetButton.style.fontSize = '1em';
resetButton.style.borderRadius = '8px';
resetButton.style.cursor = 'pointer';
resetButton.style.border = '1px solid #ccc';
resetButton.style.background = '#f0f0f0';

resetButton.addEventListener('click', () => {
  resetCycle();
});

document.body.appendChild(resetButton);

// Initial load
loadData();
