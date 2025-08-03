let breathCount = 0;
const totalBreaths = 3;

const messageContainer = document.getElementById('message-container');
const startButton = document.getElementById('start-button');

let lunarMessages = null;
let astroMessages = null;
let absurdMessages = null;
let ichingMessages = null;

startButton.disabled = true; // Disable start until data loads

async function loadJSON(file) {
  const response = await fetch(file);
  return await response.json();
}

async function loadAllMessages() {
  try {
    lunarMessages = await loadJSON('lunar.json');
    astroMessages = await loadJSON('astrocart.json');
    absurdMessages = await loadJSON('absurd.json');
    ichingMessages = await loadJSON('iching.json');
    startButton.disabled = false; // Enable once all loaded
    messageContainer.textContent = 'sync breath';
    fadeInMessage();
  } catch (error) {
    messageContainer.textContent = 'Error loading messages. Try again later.';
    console.error('Error loading JSON files:', error);
  }
}

function fadeInMessage() {
  messageContainer.classList.add('show');
}

function fadeOutMessage() {
  messageContainer.classList.remove('show');
}

function getMoonPhaseLabel() {
  const now = new Date();
  const synodicMonth = 29.53058867;
  const newMoon = new Date('2025-07-21T18:17:00Z');
  const daysSince = (now - newMoon) / (1000 * 60 * 60 * 24);
  const currentPhase = (daysSince % synodicMonth) / synodicMonth;

  if (currentPhase < 0.0625 || currentPhase >= 0.9375) return 'new_moon';
  if (currentPhase < 0.1875) return 'waxing_crescent';
  if (currentPhase < 0.3125) return 'first_quarter';
  if (currentPhase < 0.4375) return 'waxing_gibbous';
  if (currentPhase < 0.5625) return 'full_moon';
  if (currentPhase < 0.6875) return 'waning_gibbous';
  if (currentPhase < 0.8125) return 'last_quarter';
  return 'waning_crescent';
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickRandomKey(obj) {
  const keys = Object.keys(obj);
  return keys[Math.floor(Math.random() * keys.length)];
}

// NEW function to get today's hexagram with string keys fix
function getTodaysHexagram() {
  // Use current day of year (1–365/366)
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now - start;
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);

  // Map dayOfYear (mod 64, 1-based)
  const hexNum = ((dayOfYear % 64) + 1).toString();

  if (ichingMessages && ichingMessages[hexNum]) {
    return ichingMessages[hexNum];
  }
  return null;
}

function startBreathCycle() {
  breathCount = 0;
  startButton.style.opacity = '0.6';
  startButton.style.transform = 'scale(1.2)';
  updateButtonText('Clear exhale...');
  fadeInMessage();
  setTimeout(() => {
    doBreath();
  }, 3000); // 3 sec clearing exhale delay
}

function updateButtonText(text) {
  startButton.textContent = text;
}

function doBreath() {
  if (breathCount >= totalBreaths) {
    displayMessages();
    return;
  }

  updateButtonText('...in...');
  fadeInMessage();
  startButton.style.transform = 'scale(1.2)';

  setTimeout(() => {
    updateButtonText('...out...');
    fadeInMessage();
    startButton.style.transform = 'scale(1)';
    
    breathCount++;
    setTimeout(() => {
      doBreath();
    }, 3500);
  }, 3500);
}

function displayMessages() {
  startButton.style.opacity = '0.9';
  startButton.style.transform = 'scale(1)';
  
  if (!lunarMessages || !astroMessages || !absurdMessages || !ichingMessages) {
    messageContainer.textContent = 'Something went wrong. Please refresh.';
    fadeInMessage();
    return;
  }

  const moonPhase = getMoonPhaseLabel();
  const lunarMsg = pickRandom(lunarMessages[moonPhase]?.aligned || ['Moon is shy.']);
  const astroKey = pickRandomKey(astroMessages);
  const astroHint = astroMessages[astroKey]?.hint || 'The stars say nothing for now.';
  const absurd = pickRandom(absurdMessages.absurd_reflections || ['Reality winks.']);
  const hexagram = getTodaysHexagram();

  messageContainer.innerHTML = `
    <div>${lunarMsg}</div>
    <div style="margin-top: 10px;">${astroHint}</div>
    <div style="margin-top: 10px; font-weight: bold; margin-top: 20px;">
      ${hexagram
        ? `I Ching: ${hexagram.name} — ${hexagram.direction}`
        : 'No hexagram for today.'}
    </div>
    <div style="margin-top: 20px; font-style: italic;">${absurd}</div>
  `;

  fadeInMessage();
}

startButton.addEventListener('click', () => {
  if (breathCount === 0) {
    startBreathCycle();
  }
});

loadAllMessages();
