let breathCount = 0;
let hasCompletedCycle = false;
let lastVisitTime = localStorage.getItem('lastVisitTime');
let breathStart = null;
let breathHeld = false;
const holdThreshold = 500; // Minimum hold duration ms
const cooldownMinutes = 24;
const requiredBreaths = 12;

const messageContainer = document.getElementById("message-container");
const breathButton = document.getElementById("breath-button");
const breathCountDisplay = document.getElementById("breath-count");
const resetButton = document.createElement('button');
resetButton.textContent = 'Reset';
resetButton.style.marginTop = '20px';
resetButton.style.padding = '8px 16px';
resetButton.style.fontSize = '1em';
resetButton.style.borderRadius = '8px';
resetButton.style.border = '1px solid #ccc';
resetButton.style.background = '#eee';
resetButton.style.cursor = 'pointer';
resetButton.style.display = 'none'; // hidden initially
document.body.appendChild(resetButton);

let iching = null;
let astrocarto = null;
let lunarReflections = null;
let absurdEndings = null;

// Helper functions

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

function displayMessage() {
  const now = new Date();
  const seed = getSeed();
  const moonPhase = getMoonPhase();

  // Pick I Ching hexagram key and message
  const iChingKey = pickObjectKey(iching, seed);
  const iChingObj = iching[iChingKey];
  const iChingMessage = iChingObj ? `${iChingObj.name}: ${iChingObj.direction}` : "Awaiting cosmic insight...";

  // Pick astrocartography hint and absurd
  const astroKey = pickObjectKey(astrocarto, seed + 2);
  const astroObj = astrocarto[astroKey];
  const astroMessage = astroObj ? astroObj.hint : "Stars whisper in silence.";

  // Pick lunar aligned message array and pick one
  const lunarObj = lunarReflections[moonPhase];
  const lunarMessage = lunarObj && lunarObj.aligned
    ? pickMessage(lunarObj.aligned, seed + 5)
    : "The moon is busy elsewhere.";

  // Pick absurd ending
  const absurd = absurdEndings && absurdEndings.absurd_reflections
    ? pickMessage(absurdEndings.absurd_reflections, seed + 7)
    : "The void giggles softly.";

  messageContainer.innerHTML = `
    <div style="margin-bottom:10px;">${iChingMessage}</div>
    <div style="margin-bottom:10px;">${astroMessage}</div>
    <div style="margin-bottom:10px;">${lunarMessage}</div>
    <div style="margin-top:20px;font-style:italic;color:#666;">${absurd}</div>
  `;

  localStorage.setItem('lastVisitTime', now.getTime().toString());
  breathButton.disabled = true;
  resetButton.style.display = 'inline-block';
}

function resetCycle() {
  breathCount = 0;
  hasCompletedCycle = false;
  breathCountDisplay.textContent = `Breaths: ${breathCount}/${requiredBreaths}`;
  messageContainer.textContent = "Hold spacebar or tap & hold with each breath";
  breathButton.disabled = false;
  resetButton.style.display = 'none';
  lastVisitTime = null;
  localStorage.removeItem('lastVisitTime');
}

// Breath interaction (spacebar or button hold/tap)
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

function setupBreathListeners() {
  // Touch and hold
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
}

resetButton.addEventListener('click', resetCycle);

// Load JSON data asynchronously
async function loadJsonData() {
  try {
    const ichingResp = await fetch('iching.json');
    iching = await ichingResp.json();

    const astroResp = await fetch('astrocarto.json');
    astrocarto = await astroResp.json();

    const lunarResp = await fetch('lunar.json');
    lunarReflections = await lunarResp.json();

    const absurdResp = await fetch('absurd.json');
    absurdEndings = await absurdResp.json();

    initUI();
  } catch (e) {
    messageContainer.textContent = 'Error loading messages. Please try again later.';
    breathButton.disabled = true;
    console.error('Failed to load JSON:', e);
  }
}

function initUI() {
  if (isCooldownActive()) {
    messageContainer.textContent = "Breath cycle completed. Come back later.";
    breathButton.disabled = true;
    resetButton.style.display = 'inline-block';
  } else {
    breathCountDisplay.textContent = `Breaths: ${breathCount}/${requiredBreaths}`;
    messageContainer.textContent = "Hold spacebar or tap & hold with each breath";
    breathButton.disabled = false;
    resetButton.style.display = 'none';
  }

  setupBreathListeners();
}

// Start
loadJsonData();
