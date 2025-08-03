let breathCount = 0;
const totalBreaths = 3;

const messageContainer = document.getElementById('message-container');
const startButton = document.getElementById('start-button');

let lunarMessages = null;
let astroMessages = null;
let absurdMessages = null;
let ichingMessages = null;

startButton.disabled = true;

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
    startButton.disabled = false;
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
  messageContainer.textContent = '';
  startButton.disabled = true;
  startButton.style.opacity = '0.6';
  doBreath();
}

function doBreath() {
  if (breathCount === 0) {
    animateBreathCycle('...clear...', () => {
      setTimeout(() => {
        breathCount++;
        doBreath();
      }, 1000);
    });
    return;
  }

  if (breathCount > totalBreaths) {
    displayMessages();
    return;
  }

  animateBreathCycle('...in...', () => {
    setTimeout(() => {
      animateBreathCycle('...out...', () => {
        breathCount++;
        setTimeout(doBreath, 1000);
      });
    }, 4000);
  });
}

function animateBreathCycle(text, callback) {
  startButton.style.opacity = '0.6';
  startButton.classList.remove('fade');
  void startButton.offsetWidth;
  startButton.classList.add('fade');
  startButton.textContent = text;
  setTimeout(() => {
    callback();
  }, 1000);
}

function displayMessages() {
  const moonPhase = getMoonPhaseLabel();
  const lunarMsg = pickRandom(lunarMessages[moonPhase]?.aligned || ['Moon is shy.']);
  const astroKey = pickRandomKey(astroMessages);
  const astroHint = astroMessages[astroKey]?.hint || 'The stars say nothing for now.';
  const absurd = pickRandom(absurdMessages.absurd_reflections || ['Reality winks.']);
  const ichingHex = pickRandom(ichingMessages.hexagrams || []);
  const ichingMsg = ichingHex
    ? `Hexagram ${ichingHex.number}: ${ichingHex.name}<br><em>${ichingHex.judgment}</em>`
    : 'No hexagram today.';

  messageContainer.innerHTML = `
    <div>${lunarMsg}</div>
    <div style="margin-top: 10px;">${astroHint}</div>
    <div style="margin-top: 10px;">${ichingMsg}</div>
    <div style="margin-top: 20px; font-style: italic;">${absurd}</div>
  `;

  messageContainer.classList.remove('show');
  void messageContainer.offsetWidth;
  messageContainer.classList.add('show');

  startButton.style.opacity = '0.9';
  startButton.disabled = false;
  startButton.textContent = 'again?';
}

startButton.addEventListener('click', () => {
  startBreathCycle();
});

loadAllMessages();
