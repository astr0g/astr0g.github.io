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

  const absurd = pickRandom(absurdMessages.absurd_reflections || ['Reality winks.']);
const absurdLine = absurd[0]; // Full absurd line (e.g., "The moon dances / the dust listens.")
let absurdHTML = "";

if (absurdLine.includes(" / ")) {
  const [subject, object] = absurdLine.split(" / ");
  absurdHTML = `
    <div style="margin-top: 20px; font-style: italic;">
      <span class="seed-select" data-seed="${subject.trim()}">${subject.trim()}</span>
      <span> / </span>
      <span class="seed-select" data-seed="${object.trim()}">${object.trim()}</span>
    </div>
  `;
} else {
  absurdHTML = `<div style="margin-top: 20px; font-style: italic;">${absurdLine}</div>`;
}

messageContainer.innerHTML = `
  <div>${lunarMsg}</div>
  <div style="margin-top: 10px;">${astroHint}</div>
  <div style="margin-top: 10px; font-weight: bold;">${ichingMsg}</div>
  ${absurdHTML}
`;

messageContainer.classList.add('show');

// Add click listeners for seed spans
document.querySelectorAll(".seed-select").forEach(span => {
  span.addEventListener("click", () => {
    const seed = span.getAttribute("data-seed");
    handleSeedSelection(seed);
  });

  span.addEventListener("mouseover", () => {
    span.style.textDecoration = "underline";
    span.style.cursor = "pointer";
  });

  span.addEventListener("mouseout", () => {
    span.style.textDecoration = "none";
  });
});

}

startButton.addEventListener('click', () => {
  startBreathCycle();
});

loadAllMessages();

/* function showSeedSelection(subject, object) {
  const container = document.getElementById("seed-selection-container");
  container.innerHTML = `
    <div class="seed-text">Choose your seed:</div>
    <button class="seed-button" onclick="handleSeedSelection('${subject}')">${subject}</button>
    <button class="seed-button" onclick="handleSeedSelection('${object}')">${object}</button>
  `;
  container.style.display = "flex";
} */

function handleSeedSelection(seedWord) {
  document.getElementById("seed-selection-container").style.display = "none";
  drawFractal(seedWord);
}



/* drawFractal(selectedSeedWord); */


function drawFractal(seedWord) {
  const canvas = document.getElementById("fractal-canvas");
  const ctx = canvas.getContext("2d");
  canvas.classList.add("visible");

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Default Parameters
  let baseRadius = 280;
  let depth = 4;
  let color = "#111";
  let symmetry = 4;

  // Transformations based on seed
  if (seedWord) {
    const word = seedWord.toLowerCase();
    if (["light", "clarity", "sun", "truth"].includes(word)) {
      color = "#ffd700"; // golden
      depth = 5;
    } else if (["shadow", "grief", "loss", "silence"].includes(word)) {
      color = "#444";
      baseRadius = 240;
      symmetry = 3;
    } else if (["flow", "breath", "water", "time"].includes(word)) {
      color = "#0077be"; // blue
      baseRadius = 260;
      symmetry = 5;
    } else if (["fire", "rage", "spark", "action"].includes(word)) {
      color = "#cc3300"; // red
      depth = 3;
      symmetry = 6;
    } else {
      // For unknown seeds, use a random palette
      const colors = ["#aa00ff", "#00bfa5", "#ff4081", "#ff6f00"];
      color = colors[Math.floor(Math.random() * colors.length)];
    }
  }

  ctx.strokeStyle = color;
  ctx.lineWidth = 1.2;

  function drawCircle(x, y, radius, currentDepth) {
    if (currentDepth === 0 || radius < 1) return;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.stroke();

    const angleStep = (2 * Math.PI) / symmetry;
    const newRadius = radius * 0.5;

    for (let i = 0; i < symmetry; i++) {
      const angle = i * angleStep;
      const newX = x + radius * Math.cos(angle);
      const newY = y + radius * Math.sin(angle);
      drawCircle(newX, newY, newRadius, currentDepth - 1);
    }
  }

  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  drawCircle(centerX, centerY, baseRadius, depth);
}

/* function downloadFractal() {
  const canvas = document.getElementById("fractal-canvas");
  const link = document.createElement("a");
  link.download = "your-fractal.jpg";
  link.href = canvas.toDataURL("image/jpeg", 1.0);
  link.click();
} */

