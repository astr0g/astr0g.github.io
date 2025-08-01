const button = document.getElementById('breath-button');
const messageContainer = document.getElementById('message-container');
const breathCountDisplay = document.getElementById('breath-count');

let breathCount = 0;
let lastCycleTimestamp = localStorage.getItem("lastCycleTime") || null;

// Helpers
function getMoonPhase(now) {
  const lp = 2551443;
  const new_moon = new Date("2001-01-01T00:00:00Z").getTime();
  const phase = ((now.getTime() - new_moon) / 1000) % lp;
  const phaseDays = Math.floor(phase / (24 * 3600));
  return phaseDays % 30;
}

function getBreathPolarity(now) {
  const totalMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  return Math.floor(totalMinutes / 24) % 2 === 0 ? "left" : "right";
}

function generateSeed(now) {
  const t = now.getTime();
  const polarity = getBreathPolarity(now);
  const moonPhase = getMoonPhase(now);
  return (t % 9973) + moonPhase * 13 + (polarity === "left" ? 1 : 0);
}

function pseudoRandom(seed) {
  return Math.abs(Math.sin(seed) * 10000) % 1;
}

// Messages
const baseMessages = [
  "Let the mountain yawn.",
  "Your breath is older than your thoughts.",
  "Consider the patience of stones.",
  "Nothing happened, and it was enough.",
  "The fish has no word for water.",
  "A whisper does not age.",
  "Absurdity is the shadow of grace.",
  "Everything trembles once, even silence.",
  "A cloud forgets it was a river.",
  "You are the punctuation in a sleeping sentence."
];

// Mock hexagram logic
function drawHexagram(seed) {
  const lines = [];
  for (let i = 0; i < 6; i++) {
    lines.push((Math.floor(pseudoRandom(seed + i) * 2)) ? "yang" : "yin");
  }
  return lines;
}

function getAbsurdConclusion(seed) {
  const endings = [
    "And yet, the spoon refused to bend.",
    "The snail keeps no calendar.",
    "This breath is your first disguise.",
    "Fold the sky. Tuck it behind your ear.",
    "Drink the moment before it looks at you.",
    "Now, forget you remembered this.",
    "One breath equals one universe reset.",
    "Everything you need is already humming.",
    "You almost caught it. Breathe again.",
    "Even the moon blinks."
  ];
  const i = Math.floor(pseudoRandom(seed + 42) * endings.length);
  return endings[i];
}

// Main logic
function handleBreathTap() {
  const now = new Date();
  const last = lastCycleTimestamp ? new Date(parseInt(lastCycleTimestamp)) : null;
  const diff = last ? (now - last) / 1000 / 60 : Infinity;

  if (diff < 24) {
    messageContainer.textContent = "The nāḍī breath cycle is still unfolding. Return when the rhythm shifts.";
    return;
  }

  breathCount++;
  breathCountDisplay.textContent = `Breaths: ${breathCount} / 12`;

  if (breathCount >= 12) {
    const seed = generateSeed(now);
    const baseIndex = Math.floor(pseudoRandom(seed) * baseMessages.length);
    const hexagram = drawHexagram(seed); // not shown, but informs the seed
    const moonPhase = getMoonPhase(now);
    const polarity = getBreathPolarity(now);
    const absurdLine = getAbsurdConclusion(seed);

    const message = `${baseMessages[baseIndex]}\n\n(moon:${moonPhase}, breath:${polarity})\n\n${absurdLine}`;
    messageContainer.textContent = message;
    localStorage.setItem("lastCycleTime", now.getTime().toString());

    button.disabled = true;
    breathCountDisplay.textContent = "Cycle complete. Return in ~24 minutes.";
  }
}

button.addEventListener('click', handleBreathTap);
