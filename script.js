let breathCount = 0;
const totalBreaths = 3;

const messageContainer = document.getElementById('message-container');
const startButton = document.getElementById('start-button');

let lunarMessages = null;
let astroMessages = null;
let absurdMessages = null;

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
    startButton.disabled = false; // Enable once all loaded
    messageContainer.textContent = 'contact';
    fadeIn(startButton);
  } catch (error) {
    messageContainer.textContent = 'Error loading messages. Try again later.';
    console.error('Error loading JSON files:', error);
  }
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

// Fade utility functions
function fadeIn(element) {
  element.classList.remove('fade-out');
  element.classList.add('fade-in');
}

function fadeOut(element) {
  element.classList.remove('fade-in');
  element.classList.add('fade-out');
}

function startBreathCycle() {
  breathCount = 0;
  messageContainer.textContent = '...in...';
  fadeIn(messageContainer);
  fadeOut(startButton);
  doBreath();
}

function doBreath() {
  if (breathCount >= totalBreaths) {
    displayMessages();
    return;
  }

  startButton.style.transform = 'scale(1.2)';
  messageContainer.textContent = '...in...';
  fadeIn(messageContainer);

  setTimeout(() => {
    startButton.style.transform = 'scale(1)';
    messageContainer.textContent = '...out...';
    fadeIn(messageContainer);
    setTimeout(() => {
      breathCount++;
      doBreath();
    }, 4000);
  }, 4000);
}

function displayMessages() {
  if (!lunarMessages || !astroMessages || !absurdMessages) {
    messageContainer.textContent = 'Something went wrong. Please refresh.';
    return;
  }

  const moonPhase = getMoonPhaseLabel();
  const lunarMsg = pickRandom(lunarMessages[moonPhase]?.aligned || ['Moon is shy.']);
  const astroKey = pickRandomKey(astroMessages);
  const astroHint = astroMessages[astroKey]?.hint || 'The stars say nothing for now.';
  const absurd = pickRandom(absurdMessages.absurd_reflections || ['Reality winks.']);

  messageContainer.innerHTML = `
    <div>${lunarMsg}</div>
    <div style="margin-top: 10px;">${astroHint}</div>
    <div style="margin-top: 20px; font-style: italic;">${absurd}</div>
  `;
  fadeIn(messageContainer);
}

startButton.addEventListener('click', () => {
  startBreathCycle();
});

loadAllMessages();
