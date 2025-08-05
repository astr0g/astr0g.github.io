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

function getIchingKeyForToday() {
  const today = new Date();
  const startOfYear = new Date(today.getFullYear(), 0, 0);
  const diff = today - startOfYear;
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  return ((dayOfYear % 64) + 1).toString();
}
function startBreathCycle() {
  breathCount = 0;
  startButton.disabled = true;
  startButton.style.opacity = '0.4';
  startButton.style.transform = 'scale(1)';
  startButton.textContent = 'clearing';
  messageContainer.textContent = 'a clearing breath';
  messageContainer.classList.add('show');

  doClearingBreath();
}

function doClearingBreath() {
  startButton.style.transform = 'scale(1.2)';
  startButton.textContent = '...in...';

  setTimeout(() => {
    startButton.style.transform = 'scale(1)';
    startButton.textContent = '...out...';

    setTimeout(() => {
      breathCount = 0;
      messageContainer.textContent = 'b r e a t h e';
      messageContainer.classList.add('show');
      doBreath(); // Begin main cycle
    }, 4000);

  }, 4000);
}

function doBreath() {
  if (breathCount >= totalBreaths) {
    displayMessages();
    return;
  }

  startButton.style.transform = 'scale(1.2)';
  startButton.textContent = '...in...';

  setTimeout(() => {
    startButton.style.transform = 'scale(1)';
    startButton.textContent = '...out...';

    setTimeout(() => {
      breathCount++;
      doBreath();
    }, 4000);

  }, 4000);
}

/* function startBreathCycle() {
  breathCount = 0;
  startButton.disabled = true;
  startButton.style.opacity = '0.9';
  startButton.textContent = '...in...';
  messageContainer.textContent = '';
  messageContainer.classList.remove('show'); // reset fade-in for message
  doBreath();
} */

/* function doBreath() {
  if (breathCount >= totalBreaths) {
    displayMessages();
    return;
  }

  startButton.style.transform = 'scale(1.2)';
  startButton.textContent = '...in...';

  setTimeout(() => {
    startButton.style.transform = 'scale(1)';
    startButton.textContent = '...out...';

    setTimeout(() => {
      breathCount++;
      doBreath();
    }, 4000);
  }, 4000);
} */

function displayMessages() {
  if (!lunarMessages || !astroMessages || !absurdMessages || !ichingMessages) {
    messageContainer.textContent = 'Something went wrong. Please refresh.';
    return;
  }

  const moonPhase = getMoonPhaseLabel();
  const lunarMsg = pickRandom(lunarMessages[moonPhase]?.aligned || ['Moon is shy.']);
  const astroKey = pickRandomKey(astroMessages);
  const astroHint = astroMessages[astroKey]?.hint || 'The stars say nothing for now.';
  const absurd = pickRandom(absurdMessages.absurd_reflections || ['Reality winks.']);

  const ichingKey = getIchingKeyForToday();
  let ichingMsg = "No hexagram today.";
  if (ichingKey && ichingMessages[ichingKey]) {
    const ichingData = ichingMessages[ichingKey];
    ichingMsg = `${ichingData.name}: ${ichingData.direction}`;
  }

  messageContainer.innerHTML = `
    <div>${lunarMsg}</div>
    <div style="margin-top: 10px;">${astroHint}</div>
    <div style="margin-top: 10px; font-weight: bold;">${ichingMsg}</div>
    <div style="margin-top: 20px; font-style: italic;">${absurd}</div>
  `;

  // Trigger fade-in
  messageContainer.classList.add('show');

  // Reset start button
  startButton.textContent = 'now';
  startButton.style.opacity = '0.9';
  startButton.style.transform = 'scale(1)';
  startButton.disabled = false;

  // Activate canvas fractal and seed options
  prepareFractalAndSeedSelection(lunarMsg, astroHint, ichingMsg, absurd);
}

startButton.addEventListener('click', () => {
  startBreathCycle();
});

loadAllMessages();

function generateInitialFractal(context, seedWords) {
  context.clearRect(0, 0, 1920, 1920);
  context.fillStyle = "black";
  context.fillRect(0, 0, 1920, 1920);
  context.strokeStyle = "white";

  seedWords.forEach((word, i) => {
    const angle = i * (Math.PI * 2 / seedWords.length);
    const radius = 300 + i * 50;
    const x = 960 + Math.cos(angle) * radius;
    const y = 960 + Math.sin(angle) * radius;
    context.beginPath();
    context.arc(x, y, 30, 0, 2 * Math.PI);
    context.stroke();
    context.fillStyle = `hsl(${i * 60}, 100%, 70%)`;
    context.fill();
    context.font = "20px sans-serif";
    context.fillStyle = "white";
    context.fillText(word, x - 20, y + 5);
  });
}

function transformFractal(context, seed) {
  // Basic transformation - add swirl with seed hash
  const hash = [...seed].reduce((acc, c) => acc + c.charCodeAt(0), 0);
  for (let i = 0; i < 200; i++) {
    const angle = i * 0.2;
    const radius = i * 5;
    const x = 960 + Math.cos(angle + hash) * radius;
    const y = 960 + Math.sin(angle + hash) * radius;
    context.beginPath();
    context.arc(x, y, 2, 0, 2 * Math.PI);
    context.fillStyle = `hsl(${(hash + i) % 360}, 100%, 60%)`;
    context.fill();
  }
}

function prepareFractalAndSeedSelection(lunarMsg, astroHint, ichingMsg, absurd) {
  const canvas = document.getElementById('fractal-canvas');
  const ctx = canvas.getContext('2d');
  canvas.style.display = 'block';

  const seedWords = [lunarMsg, astroHint, ichingMsg];
  generateInitialFractal(ctx, seedWords);

  const seedSelection = document.getElementById('seed-selection');
  seedSelection.style.display = 'block';

  const absurdParts = absurd.split(" ");
  const seedSubject = absurdParts.slice(0, Math.floor(absurdParts.length / 2)).join(" ");
  const seedObject = absurdParts.slice(Math.floor(absurdParts.length / 2)).join(" ");

  document.getElementById('seed-subject').onclick = () => {
    transformFractal(ctx, seedSubject);
    seedSelection.style.display = 'none';
  };
  document.getElementById('seed-object').onclick = () => {
    transformFractal(ctx, seedObject);
    seedSelection.style.display = 'none';
  };
}


