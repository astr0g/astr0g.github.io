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

// Create reset button
const resetButton = document.createElement("button");
resetButton.id = "reset-button";
resetButton.textContent = "Reset";
resetButton.style.display = "none";
document.body.appendChild(resetButton);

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

  if (phase < 1.84566) return 'New Moon';
  else if (phase < 5.53699) return 'Waxing Crescent';
  else if (phase < 9.22831) return 'First Quarter';
  else if (phase < 12.91963) return 'Waxing Gibbous';
  else if (phase < 16.61096) return 'Full Moon';
  else if (phase < 20.30228) return 'Waning Gibbous';
  else if (phase < 23.99361) return 'Last Quarter';
  else return 'Waning Crescent';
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

const iching = {
  "䷀": "Creative force stirs within stillness.",
  "䷁": "Receptive ground waits for intention.",
  "䷂": "Difficulty at the beginning holds potential.",
  // ... fill in all 64 hexagrams as needed
};

const astrocarto = {
  "Sun": "Light your path without burning others.",
  "Moon": "Let your tides guide the current.",
  "Venus": "Beauty is a form of nourishment.",
  "Mars": "Tension can sharpen the edge.",
};

const lunarReflections = {
  "New Moon": "Now is the seed beneath the soil.",
  "Full Moon": "Everything shines, even the strange.",
  "Waning Crescent": "Let what is soft fall away.",
  "Waxing Gibbous": "Grow quietly and without rush.",
};

const absurdEndings = [
  "Also, your socks may be telepathic.",
  "This message will self-destruct in no measurable way.",
  "Breathe in. Breathe out. Eat a mango.",
  "There is a small frog applauding you from afar.",
  "Your atoms are 92% confused, and that’s okay."
];

function displayMessage() {
  const now = new Date();
  const seed = getSeed();
  const moonPhase = getMoonPhase();

  const iChingKey = pickObjectKey(iching, seed);
  const iChingMessage = iching[iChingKey];
  const astroKey = pickObjectKey(astrocarto, seed + 2);
  const astroMessage = astrocarto[astroKey];
  const lunarMessage = lunarReflections[moonPhase] || "The moon is busy elsewhere.";
  const absurd = pickMessage(absurdEndings, seed + 3);

  messageContainer.innerHTML = `
    <div>${iChingMessage}</div>
    <div>${astroMessage}</div>
    <div>${lunarMessage}</div>
    <div style="margin-top:20px;font-style:italic">${absurd}</div>
  `;
  localStorage.setItem('lastVisitTime', now.getTime().toString());
  breathButton.style.display = "none";
  resetButton.style.display = "inline-block";
}

function registerBreath() {
  if (isCooldownActive()) {
    messageContainer.textContent = "Try again after the next breath cycle.";
    breathButton.disabled = true;
    return;
  }

  if (hasCompletedCycle) {
    displayMessage();
    return;
  }

  breathCount++;
  breathCountDisplay.textContent = `Breaths: ${breathCount}/${requiredBreaths}`;

  if (breathCount >= requiredBreaths) {
    hasCompletedCycle = true;
    breathButton.textContent = "Reveal Message";
  }
}

// Reset logic
resetButton.addEventListener("click", () => {
  localStorage.removeItem("lastVisitTime");
  breathCount = 0;
  hasCompletedCycle = false;
  breathButton.textContent = "Hold Breath";
  breathButton.disabled = false;
  breathButton.style.display = "inline-block";
  resetButton.style.display = "none";
  breathCountDisplay.textContent = `Breaths: ${breathCount}/${requiredBreaths}`;
  messageContainer.textContent = "Hold spacebar or tap & hold with each breath";
});

// Button interaction
breathButton.addEventListener('mousedown', () => {
  if (breathHeld) return;
  breathStart = Date.now();
  breathHeld = true;
});

breathButton.addEventListener('mouseup', () => {
  if (!breathHeld) return;
  const heldDuration = Date.now() - breathStart;
  breathHeld = false;
  if (heldDuration >= holdThreshold) registerBreath();
});

breathButton.addEventListener('touchstart', (e) => {
  e.preventDefault();
  if (breathHeld) return;
  breathStart = Date.now();
  breathHeld = true;
});

breathButton.addEventListener('touchend', () => {
  const heldDuration = Date.now() - breathStart;
  breathHeld = false;
  if (heldDuration >= holdThreshold) registerBreath();
});

// Spacebar support
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !breathHeld) {
    breathStart = Date.now();
    breathHeld = true;
    e.preventDefault();
  }
});

document.addEventListener('keyup', (e) => {
  if (e.code === 'Space' && breathHeld) {
    const heldDuration = Date.now() - breathStart;
    breathHeld = false;
    if (heldDuration >= holdThreshold) registerBreath();
    e.preventDefault();
  }
});

// On load
if (isCooldownActive()) {
  messageContainer.textContent = "Breath cycle completed. Come back later.";
  breathButton.disabled = true;
} else {
  messageContainer.textContent = "Hold spacebar or tap & hold with each breath";
  breathButton.disabled = false;
  breathCountDisplay.textContent = `Breaths: ${breathCount}/${requiredBreaths}`;
}
