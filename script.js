let breathCount = 0;
const totalBreaths = 3;
let isBreathing = false;
let breathInterval;

const circle = document.getElementById('breath-circle');
const breathCountDisplay = document.getElementById('breath-count');
const messageContainer = document.getElementById('message-container');
const resetButton = document.getElementById('reset-button');

let lunarData, absurdData, ichingData, astrocartData;

async function loadJSONData() {
  try {
    const [lunarRes, absurdRes, ichingRes, astroRes] = await Promise.all([
      fetch('lunar.json'),
      fetch('absurd.json'),
      fetch('iching.json'),
      fetch('astrocart.json'),
    ]);

    lunarData = await lunarRes.json();
    absurdData = await absurdRes.json();
    ichingData = await ichingRes.json();
    astrocartData = await astroRes.json();
  } catch (error) {
    console.error('Error loading JSON files:', error);
  }
}

function updateBreathVisual() {
  breathCountDisplay.textContent = `Breath ${breathCount} of ${totalBreaths}`;
}

function resetBreathCycle() {
  breathCount = 0;
  isBreathing = false;
  clearInterval(breathInterval);
  updateBreathVisual();
  messageContainer.textContent = "Tap or click the circle. Breathe slowly, three times.";
  circle.classList.remove("breathing");
}

function getLunarPhase() {
  const phases = Object.keys(lunarData);
  const now = new Date();
  const index = now.getDate() % phases.length;
  return phases[index];
}

function getRandomFromArray(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getIChingMessage() {
  const keys = Object.keys(ichingData);
  const hex = keys[Math.floor(Math.random() * keys.length)];
  return ichingData[hex]?.reflection || "The hexagram whispers without words.";
}

function getAstroHint() {
  const keys = Object.keys(astrocartData);
  const key = keys[Math.floor(Math.random() * keys.length)];
  const item = astrocartData[key];
  return `${item.hint}\n${item.absurd}`;
}

function getFinalMessage() {
  const phase = getLunarPhase();
  const lunarMessage = getRandomFromArray(lunarData[phase]?.aligned || ["The moon is busy elsewhere."]);
  const absurd = getRandomFromArray(absurdData.absurd_reflections);
  const iching = getIChingMessage();
  const astro = getAstroHint();

  return `${lunarMessage}\n\n${astro}\n\n${iching}\n\n${absurd}`;
}

function startBreathCycle() {
  if (isBreathing) return;
  isBreathing = true;

  breathInterval = setInterval(() => {
    circle.classList.add("breathing");
    setTimeout(() => circle.classList.remove("breathing"), 2000);

    breathCount++;
    updateBreathVisual();

    if (breathCount >= totalBreaths) {
      clearInterval(breathInterval);
      const finalMessage = getFinalMessage();
      messageContainer.textContent = finalMessage;
    }
  }, 4000);
}

// Listen to both click and touchstart for mobile compatibility
circle.addEventListener('click', startBreathCycle);
circle.addEventListener('touchstart', (e) => {
  e.preventDefault(); // prevent double tap zoom
  startBreathCycle();
}, { passive: false });

resetButton.addEventListener('click', resetBreathCycle);

loadJSONData().then(() => {
  messageContainer.textContent = "Tap or click the circle. Breathe slowly, three times.";
});
