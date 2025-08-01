const messageContainer = document.getElementById("message-container");
const breathButton = document.getElementById("breath-button");
const breathCountDisplay = document.getElementById("breath-count");

let breathStart = null;
let breathCount = 0;
const breathTarget = 12;
const minHoldDuration = 1500; // ms
const cooldownMinutes = .02; // 24 
const cooldownMs = cooldownMinutes * 60 * 1000;
const localStorageKey = "lastBreathCycleTime";

const localStorageMessageKey = "lastBreathCycleMessage";
const localStorageBreathCountKey = "lastBreathCount";
const localStorageCycleCompleteKey = "breathCycleComplete";

let hasCompletedCycle = false;

let lunarMessages = {};
let ichingMessages = {};
let astrocartoMessages = {};
let absurdMessages = [];

function getMoonPhase() {
  // ... same as before ...
}

function seededRandom(seed) {
  // ... same as before ...
}

function pickMessage(array, seed) {
  // ... same as before ...
}

function pickObjectKey(obj, seed) {
  // ... same as before ...
}

function isCooldownActive() {
  // ... same as before ...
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

function saveCycleState(messageArray) {
  localStorage.setItem(localStorageMessageKey, JSON.stringify(messageArray));
  localStorage.setItem(localStorageBreathCountKey, breathCount.toString());
  localStorage.setItem(localStorageCycleCompleteKey, "true");
}

function loadCycleState() {
  const savedMessage = localStorage.getItem(localStorageMessageKey);
  const savedCount = localStorage.getItem(localStorageBreathCountKey);
  const cycleComplete = localStorage.getItem(localStorageCycleCompleteKey) === "true";

  if (savedMessage && cycleComplete) {
    const messageArray = JSON.parse(savedMessage);
    displayMessage(messageArray);
    breathButton.disabled = true;
    breathCount = savedCount ? parseInt(savedCount, 10) : breathTarget;
    updateBreathCount();
    hasCompletedCycle = true;
    breathButton.textContent = "Come back later";
    return true;
  }
  return false;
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

    const lunarPhase = getMoonPhase();
    const lunarGroup = lunarMessages[lunarPhase];
    const lunarAligned = pickMessage(lunarGroup ? lunarGroup.aligned : [], cycleSeed) || "";

    const ichingKey = pickObjectKey(ichingMessages, cycleSeed);
    const ichingDir = ichingKey ? ichingMessages[ichingKey].direction : "";

    const astroKey = pickObjectKey(astrocartoMessages, cycleSeed);
    const astroHint = astroKey ? astrocartoMessages[astroKey].hint : "";

    const absurdMsg = pickMessage(absurdMessages, cycleSeed) || "";

    const finalOutput = [
      lunarAligned,
      ichingDir,
      astroHint,
      absurdMsg
    ].filter(Boolean);

    displayMessage(finalOutput);
    saveCycleState(finalOutput);

    breathButton.disabled = true;
  }
}

function init() {
  if (loadCycleState()) {
    // Already loaded saved message and disabled button
    return;
  }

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
