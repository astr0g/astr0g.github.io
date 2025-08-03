let breathCount = 0;
const totalBreaths = 3;

const messageContainer = document.getElementById('message-container');
const startButton = document.getElementById('start-button');
//const resetButton = document.getElementById('reset-button');
//const breathVisual = document.getElementById('breath-visual');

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

function startBreathCycle() {
  breathCount = 0;
  messageContainer.textContent = '...in...';
  //startButton.style.display = 'none';
  //resetButton.style.display = 'none';
  doBreath();
}

function doBreath() {
  if (breathCount >= totalBreaths) {
    displayMessages();
    return;
  }

  startButton.style.transform = 'scale(1.2)';
  //breathVisual.style.transform = 'scale(1.2)';
  messageContainer.style.opacity = '1';
  messageContainer.textContent = '...in...';
  setTimeout(() => {
    startButton.style.transform = 'scale(1)';
    messageContainer.style.opacity = '1';
    //breathVisual.style.transform = 'scale(1)';
    messageContainer.textContent = '...out...';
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

  //resetButton.style.display = 'inline-block';
}

/* resetButton.addEventListener('click', () => {
  messageContainer.textContent = 'sync with breath';
  resetButton.style.display = 'none';
  startButton.style.display = 'inline-block';
}); */

startButton.addEventListener('click', () => {
  startBreathCycle();
});

loadAllMessages();
