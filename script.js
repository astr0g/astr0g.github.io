const messageContainer = document.getElementById("message-container");
const breathButton = document.getElementById("breath-button");
const breathCountDisplay = document.getElementById("breath-count");

let breathStart = null;
let breathCount = 0;
const breathTarget = 12;
const minHoldDuration = 1500; // ms
const cooldownMinutes = 24;
const cooldownMs = cooldownMinutes * 60 * 1000;
const localStorageKey = "lastBreathCycleTime";
let hasCompletedCycle = false;

let lunarMessages = {};
let ichingMessages = {};
let astrocartoMessages = {};
let absurdMessages = [];

function getMoonPhase() {
  const now = new Date();
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14);
  const synodicMonth = 29.530588853 * 24 * 60 * 60 * 1000;
  const diff = now.getTime() - knownNewMoon;
  const phase = (diff % synodicMonth) / synodicMonth;

  if (phase < 0.0625) return "new_moon";
  else if (phase < 0.1875) return "waxing_crescent";
  else if (phase < 0.3125) return "first_quarter";
  else if (phase < 0.4375) return "waxing_gibbous";
  else if (phase < 0.5625) return "full_moon";
  else if (phase < 0.6875) return "waning_gibbous";
  else if (phase < 0.8125) return "last_quarter";
  else if (phase < 0.9375) return "waning_crescent";
  else return "new_moon";
}

function seededRandom(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function pickMessage(array, seed) {
  if (!array || array.length === 0) return "";
  const index = Math.floor(seededRandom(seed) * array.length);
  return array[index];
}

function pickObjectKey(obj, seed) {
  const keys = Object.keys(obj);
  if (keys.length === 0) return null;
  const index = Math.floor(seededRandom(seed) * keys.length);
  return keys[index];
}

function isCooldownActive() {
  const lastTime = localStorage.getItem(localStorageKey);
  if (!lastTime) return false;
  const elapsed = Date.now() - parseInt(lastTime, 10);
  return elapsed < cooldownMs;
}

function startCooldown() {
  localStorage.setItem(localStorageKey, Date.now().toString());
}

function displayMessage(finalMessage) {
  messageContainer.innerHTML = finalMessage
    .map(line => `<div style="margin: 0.3em 0;">${line}</div>`)
    .join("");
}

function updateBreathCount() {
  breathCountDisplay.textContent = `Breaths: ${breathCount} / ${breathTarget}`;
}

function shortHoldFeedback() {
  displayMessage([
    "Hold longer to complete the breath.",
    "The breath knows its own rhythm."
  ]);
}

function showCooldownMessage() {
  displayMessage([
    "Breath polarity cycle active.",
    "Please return after ~24 minutes."
  ]);
  breathButton.disabled = true;
  breathButton.textContent = "Come back later";
}

function handleBreathStart() {
  if (hasCompletedCycle || isCooldownActive()) return;
  breathStart = Date.now();
  breathButton.textContent = "Holding...";
}

function handleBreathEnd() {
  if (hasCompletedCycle || isCooldownActive() || breathStart === null) return;
  const holdDuration = Date.now() - breathStart;
  breathStart = null;
  breathButton.textContent = "Hold spacebar/tap and release with each breath";

  if (holdDuration < minHoldDuration) {
    shortHoldFeedback();
    return;
  }

  breathCount++;
  updateBreathCount();

  if (breathCount >= breathTarget) {
    hasCompletedCycle = true;
    startCooldown();

    const cycleSeed = Math.floor(Date.now() / cooldownMs);

    // Lunar phase main aligned message
    const lunarPhase = getMoonPhase();
    const lunarGroup = lunarMessages[lunarPhase];
    const lunarAligned = pickMessage(lunarGroup ? lunarGroup.aligned : [], cycleSeed) || "";

    // I Ching hexagram directional message
    const ichingKey = pickObjectKey(ichingMessages, cycleSeed);
    const ichingDir = ichingKey ? ichingMessages[ichingKey].direction : "";

    // Astrocarto hint
    const astroKey = pickObjectKey(astrocartoMessages, cycleSeed);
    const astroHint = astroKey ? astrocartoMessages[astroKey].hint : "";

    // Absurd/reflection message
    const absurdMsg = pickMessage(absurdMessages, cycleSeed) || "";

    // Compose final message array
    const finalOutput = [
      lunarAligned,
      ichingDir,
      astroHint,
      absurdMsg
    ].filter(Boolean);

    displayMessage(finalOutput);

    breathButton.disabled = true;
  }
}

function init() {
  breathButton.addEventListener("mousedown", handleBreathStart);
  breathButton.addEventListener("mouseup", handleBreathEnd);
  breathButton.addEventListener("touchstart", handleBreathStart);
  breathButton.addEventListener("touchend", handleBreathEnd);

  document.addEventListener("keydown", (e) => {
    if (e.code === "Space" && breathStart === null) {
      e.preventDefault();
      handleBreathStart();
    }
  });
  document.addEventListener("keyup", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      handleBreathEnd();
    }
  });

  if (isCooldownActive()) {
    showCooldownMessage();
  } else {
    breathButton.textContent = "Hold spacebar/tap and release with each breath";
    messageContainer.textContent = "Begin your breath cycle.";
    updateBreathCount();
  }
}

Promise.all([
  fetch("lunar.json").then(res => res.json()),
  fetch("iching.json").then(res => res.json()),
  fetch("astrocarto.json").then(res => res.json()),
  fetch("messages.json").then(res => res.json())
]).then(([lunar, iching, astrocarto, messages]) => {
  lunarMessages = lunar;
  ichingMessages = iching;
  astrocartoMessages = astrocarto;
  absurdMessages = messages.absurd_reflections || [];
  init();
}).catch(() => {
  // fallback minimal data
  lunarMessages = {
    new_moon: { aligned: ["A new start stirs within."] }
  };
  ichingMessages = {
    "1": { name: "The Creative", direction: "Initiate new cycles with confidence." }
  };
  astrocartoMessages = {
    sun: { hint: "Shine your light but know when to rest." }
  };
  absurdMessages = ["Even clocks like to daydream sometimes."];
  init();
});
