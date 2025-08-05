const canvas = document.getElementById("fractal-canvas");
const ctx = canvas.getContext("2d");
const startButton = document.getElementById("start-button");
const messageContainer = document.getElementById("message-container");

let width, height;
function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * devicePixelRatio;
  canvas.height = height * devicePixelRatio;
  canvas.style.width = width + "px";
  canvas.style.height = height + "px";
  ctx.setTransform(1, 0, 0, 1, 0, 0); // Reset transform
  ctx.scale(devicePixelRatio, devicePixelRatio);
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

let lunarMessages = null;
let astroMessages = null;
let absurdMessages = null;
let ichingMessages = null;

startButton.disabled = true;

async function loadJSON(file) {
  const res = await fetch(file);
  return await res.json();
}

async function loadAllMessages() {
  try {
    lunarMessages = await loadJSON("lunar.json");
    astroMessages = await loadJSON("astrocart.json");
    absurdMessages = await loadJSON("absurd.json");
    ichingMessages = await loadJSON("iching.json");
    startButton.disabled = false;
    messageContainer.textContent = "sync breath";
  } catch (e) {
    messageContainer.textContent = "Error loading messages. Try again later.";
    console.error(e);
  }
}
loadAllMessages();

let breathCount = 0;
const totalBreaths = 3;
let animationFrameId = null;
let fractalPhase = "breath"; // or 'final'

startButton.addEventListener("click", () => {
  startBreathCycle();
});

function startBreathCycle() {
  breathCount = 0;
  fractalPhase = "breath";
  startButton.disabled = true;
  startButton.style.opacity = "0.4";
  startButton.style.transform = "scale(1)";
  messageContainer.classList.remove("show");
  messageContainer.textContent = "a clearing breath";
  animateFractal(); // start fractal animation
  doClearingBreath();
}

function doClearingBreath() {
  startButton.style.transform = "scale(1.2)";
  startButton.textContent = "...in...";

  setTimeout(() => {
    startButton.style.transform = "scale(1)";
    startButton.textContent = "...out...";

    setTimeout(() => {
      breathCount = 0;
      messageContainer.textContent = "b r e a t h e";
      messageContainer.classList.add("show");
      doBreath();
    }, 4000);
  }, 4000);
}

function doBreath() {
  if (breathCount >= totalBreaths) {
    displayMessages();
    return;
  }
  startButton.style.transform = "scale(1.2)";
  startButton.textContent = "...in...";

  setTimeout(() => {
    startButton.style.transform = "scale(1)";
    startButton.textContent = "...out...";

    setTimeout(() => {
      breathCount++;
      doBreath();
    }, 4000);
  }, 4000);
}

function displayMessages() {
  fractalPhase = "final"; // switch fractal to final symbol mode
  breathCount = totalBreaths;
  startButton.textContent = "now";
  startButton.disabled = false;
  startButton.style.opacity = "0.9";

  if (!lunarMessages || !astroMessages || !absurdMessages || !ichingMessages) {
    messageContainer.textContent = "Something went wrong. Please refresh.";
    cancelAnimationFrame(animationFrameId);
    return;
  }

  const moonPhase = getMoonPhaseLabel();
  const lunarMsg = pickRandom(lunarMessages[moonPhase]?.aligned || ["Moon is shy."]);
  const astroKey = pickRandomKey(astroMessages);
  const astroHint = astroMessages[astroKey]?.hint || "The stars say nothing for now.";
  const absurd = pickRandom(absurdMessages.absurd_reflections || ["Reality winks."]);

  const ichingKey = getIchingKeyForToday();
  let ichingMsg = "No hexagram today.";
  if (ichingKey && ichingMessages[ichingKey]) {
    const ichingData = ichingMessages[ichingKey];
    ichingMsg = `${ichingData.name}: ${ichingData.direction}`;
  }

  messageContainer.innerHTML = `
    <div>${lunarMsg}</div>
    <div>${astroHint}</div>
    <div style="font-weight: bold;">${ichingMsg}</div>
    <div class="absurd-line">${absurd}</div>
  `;
  messageContainer.classList.add("show");

  // Reset fractal animation time origin to generate symbol with final seed
  fractalSymbolSeed = getSymbolSeedFromAbsurd(absurd);
  fractalStartTime = performance.now();
}

function getMoonPhaseLabel() {
  const now = new Date();
  const synodicMonth = 29.53058867;
  const newMoon = new Date("2025-07-21T18:17:00Z");
  const daysSince = (now - newMoon) / (1000 * 60 * 60 * 24);
  const currentPhase = (daysSince % synodicMonth) / synodicMonth;

  if (currentPhase < 0.0625 || currentPhase >= 0.9375) return "new_moon";
  if (currentPhase < 0.1875) return "waxing_crescent";
  if (currentPhase < 0.3125) return "first_quarter";
  if (currentPhase < 0.4375) return "waxing_gibbous";
  if (currentPhase < 0.5625) return "full_moon";
  if (currentPhase < 0.6875) return "waning_gibbous";
  if (currentPhase < 0.8125) return "last_quarter";
  return "waning_crescent";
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

// --- FRACTAL ANIMATION & SYMBOL GENERATION ---

let fractalStartTime = 0;
let fractalSymbolSeed = "";
let entropySeed = Math.random() * 10000;

function animateFractal(time = performance.now()) {
  ctx.clearRect(0, 0, width, height);

  if (fractalPhase === "breath") {
    drawEntropyFractal(time);
  } else if (fractalPhase === "final") {
    drawSymbolFractal(time);
  }

  animationFrameId = requestAnimationFrame(animateFractal);
}

// Abstract evolving fractal for "entropy" phase (breath cycle)
function drawEntropyFractal(time) {
  const t = time * 0.001; // seconds
  const centerX = width / 2;
  const centerY = height / 2;

  const maxRadius = Math.min(width, height) * 0.4;
  const baseRadius = maxRadius * 0.6;

  ctx.lineWidth = 1.2;
  ctx.strokeStyle = `rgba(34,34,34,0.2)`;
  ctx.fillStyle = `rgba(240,240,240,0.15)`;
  ctx.clearRect(0, 0, width, height);
  ctx.fillRect(0, 0, width, height);

  let symmetry = 5 + Math.floor(3 * Math.abs(Math.sin(t * 0.5 + entropySeed)));
  let depth = 3 + Math.floor(2 * Math.abs(Math.cos(t * 0.7 + entropySeed)));

  // Draw evolving fractal circles with fluctuating parameters
  function drawCircle(x, y, radius, depthLeft) {
    if (depthLeft <= 0 || radius < 3) return;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.stroke();

    const angleStep = (2 * Math.PI) / symmetry;
    const newRadius = radius * 0.5;

    for (let i = 0; i < symmetry; i++) {
      const angle = i * angleStep + t * 0.3 * (depthLeft);
      const newX = x + radius * Math.cos(angle);
      const newY = y + radius * Math.sin(angle);
      drawCircle(newX, newY, newRadius, depthLeft - 1);
    }
  }
  drawCircle(centerX, centerY, baseRadius, depth);
}

// Generate a symbolic fractal for the final message, seeded by absurd line words
function drawSymbolFractal(time) {
  const t = (time - fractalStartTime) * 0.001; // seconds since final message

  const centerX = width / 2;
  const centerY = height / 2;

  // Seed-based parameter setup
  const seed = fractalSymbolSeed.toLowerCase();

  // Map words to shapes & colors (simple semantic groups)
  let baseRadius = Math.min(width, height) * 0.15;
  let depth = 4;
  let color = "#111";
  let symmetry = 4;

  if (["light", "clarity", "sun", "truth"].some(w => seed.includes(w))) {
    color = "#ffd700"; // gold
    depth = 5;
    symmetry = 6;
  } else if (["shadow", "grief", "loss", "silence"].some(w => seed.includes(w))) {
    color = "#444";
    baseRadius *= 0.8;
    symmetry = 3;
  } else if (["flow", "breath", "water", "time"].some(w => seed.includes(w))) {
    color = "#0077be"; // blue
    symmetry = 5;
  } else if (["fire", "rage", "spark", "action"].some(w => seed.includes(w))) {
    color = "#cc3300"; // red
    depth = 3;
    symmetry = 6;
  } else {
    const colors = ["#aa00ff", "#00bfa5", "#ff4081", "#ff6f00"];
    color = colors[seed.charCodeAt(0) % colors.length];
  }

  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = color;
  ctx.fillStyle = "rgba(255,255,255,0)";

  // Symbolic fractal morphs slowly with time based on t
  function drawCircle(x, y, radius, currentDepth) {
    if (currentDepth === 0 || radius < 2) return;

    const pulse = 0.15 * Math.sin(t * 2 + currentDepth * 1.5);
    const modRadius = radius * (1 + pulse);

    ctx.beginPath();
    ctx.arc(x, y, modRadius, 0, 2 * Math.PI);
    ctx.stroke();

    const angleStep = (2 * Math.PI) / symmetry;
    const newRadius = radius * 0.5;

    for (let i = 0; i < symmetry; i++) {
      const angle = i * angleStep + t * 0.5 * currentDepth;
      const newX = x + modRadius * Math.cos(angle);
      const newY = y + modRadius * Math.sin(angle);
      drawCircle(newX, newY, newRadius, currentDepth - 1);
    }
  }

  drawCircle(centerX, centerY, baseRadius, depth);
}

// Extract seed word from absurd line: pick subject or object randomly
function getSymbolSeedFromAbsurd(absurdLine) {
  if (!absurdLine) return "symbol";

  const parts = absurdLine.split(" ");
  const subject = parts[0];
  const object = parts.slice(1).join(" ");
  return Math.random() < 0.5 ? subject : object || subject;
}
