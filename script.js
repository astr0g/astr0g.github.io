let breathCount = 0;
const totalBreaths = 3;

const messageContainer = document.getElementById('message-container');
const startButton = document.getElementById('start-button');

let lunarMessages = null;
let astroMessages = null;
let absurdMessages = null;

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
    startButton.disabled = false;
    messageContainer.textContent = 'contact';
    fadeIn(messageContainer);
  } catch (error) {
    messageContainer.textContent = 'Error loading messages.';
    console.error('JSON load error:', error);
  }
}

function getMoonPhaseLabel() {
  const now = new Date();
  const synodicMonth = 29.53058867;
  const newMoon = new Date('2025-07-21T18:17:00Z');
  const daysSince = (now - newMoon) / (1000 * 60 * 60 * 24);
  const phase = (daysSince % synodicMonth) / synodicMonth;

  if (phase < 0.0625 || phase >= 0.9375) return 'new_moon';
  if (phase < 0.1875) return 'waxing_crescent';
  if (phase < 0.3125) return 'first_quarter';
  if (phase < 0.4375) return 'waxing_gibbous';
  if (phase < 0.5625) return 'full_moon';
  if (phase < 0.6875) return 'waning_gibbous';
  if (phase < 0.8125) return 'last_quarter';
  return 'waning_crescent';
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickRandomKey(obj) {
  const keys = Object.keys(obj);
  return keys[Math.floor(Math.random() * keys.length)];
}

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
  buttonFadeToLow();

  // Clearing exhale before breath cycle
  messageContainer.textContent = '...clearing...';
  fadeIn(messageContainer);
  setTimeout(() => {
    fadeOut(messageContainer);
    setTimeout(() => {
      doBreath(); // Start first full breath after clearing
    }, 2000);
  }, 1000);
}

function doBreath() {
  if (breathCount >= totalBreaths) {
    buttonFadeToFull();
    displayMessages();
    return;
  }

  // Inhale
  startButton.style.transform = 'scale(1.2)';
  messageContainer.textContent = '...in...';
  fadeIn(messageContainer);

  setTimeout(() => {
    fadeOut(messageContainer);

    // Exhale after short pause
    setTimeout(() => {
      startButton.style.transform = 'scale(1)';
      messageContainer.textContent = '...out...';
      fadeIn(messageContainer);

      setTimeout(() => {
        fadeOut(messageContainer);
        breathCount++;
        setTimeout(doBreath, 1000); // Space between breaths
      }, 4000); // Duration of exhale text visible
    }, 400); // Pause between "in" and "out"
  }, 4000); // Duration of inhale
}

function displayMessages() {
  if (!lunarMessages || !astroMessages || !absurdMessages) {
    messageContainer.textContent = 'Something went wrong.';
    return;
  }

  const moonPhase = getMoonPhaseLabel();
  const lunarMsg = pickRandom(lunarMessages[moonPhase]?.aligned || ['Moon is quiet.']);
  const astroKey = pickRandomKey(astroMessages);
  const astroHint = astroMessages[astroKey]?.hint || 'Nothing stirs.';
  const absurd = pickRandom(absurdMessages.absurd_reflections || ['All is well.']);

  messageContainer.innerHTML = `
    <div>${lunarMsg}</div>
    <div style="margin-top: 10px;">${astroHint}</div>
    <div style="margin-top: 20px; font-style: italic;">${absurd}</div>
  `;
  fadeIn(messageContainer);
}

function buttonFadeToLow() {
  startButton.style.opacity = '0.6';
}

function buttonFadeToFull() {
  startButton.style.opacity = '0.9';
}

startButton.addEventListener('click', () => {
  startBreathCycle();
});

loadAllMessages();
