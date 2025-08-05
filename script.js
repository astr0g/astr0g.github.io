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
    <div id="absurd-line" style="margin-top: 20px; font-style: italic; cursor: pointer;" title="Click to seed fractal">${absurd}</div>
  `;

  // Trigger fade-in
  messageContainer.classList.add('show');

  // Reset start button
  startButton.textContent = 'now';
  startButton.style.opacity = '0.9';
  startButton.style.transform = 'scale(1)';
  startButton.disabled = false;

  // Attach click to absurd line for fractal seed
  const absurdLineEl = document.getElementById("absurd-line");
  absurdLineEl.addEventListener("click", () => {
    handleAbsurdSeed(absurd);
  });
}

startButton.addEventListener('click', () => {
  startBreathCycle();
});

loadAllMessages();

function handleAbsurdSeed(absurdLine) {
  // Parse first word as subject and rest as object
  if (!absurdLine || !absurdLine.includes(" ")) return;

  const [subject, ...rest] = absurdLine.split(" ");
  const object = rest.join(" ");

  // Randomly seed using subject or object depending on a simple random toggle
  const seedWord = Math.random() < 0.5 ? subject : object;

  drawSacredGeometry(seedWord);
}

function drawSacredGeometry(seedWord) {
  const canvas = document.getElementById("fractal-canvas");
  const ctx = canvas.getContext("2d");
  canvas.classList.add("visible");

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#121212"; // crisp black lines
  ctx.lineWidth = 1.5;

  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;

  // Base parameters influenced by seed word length and first char code
  const baseRadius = 100 + (seedWord.length * 5);
  const petals = (seedWord.charCodeAt(0) % 6) + 5; // between 5 and 10 petals
  const layers = 4;

  // Draw circle helper
  function drawCircle(x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.stroke();
  }

  // Draw petal shape helper
  function drawPetal(cx, cy, r, angle) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + r * Math.cos(angle - Math.PI / petals), cy + r * Math.sin(angle - Math.PI / petals));
    ctx.lineTo(cx + r * Math.cos(angle + Math.PI / petals), cy + r * Math.sin(angle + Math.PI / petals));
    ctx.closePath();
    ctx.stroke();
  }

  // Draw concentric circles with petals
  for(let layer = 0; layer < layers; layer++) {
    const radius = baseRadius * (1 - layer * 0.18);
    drawCircle(centerX, centerY, radius);

    for(let i = 0; i < petals; i++) {
      const angle = (2 * Math.PI / petals) * i;
      drawPetal(centerX, centerY, radius, angle);
    }
  }
}
