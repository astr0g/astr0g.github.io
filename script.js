const messageContainer = document.getElementById("message-container");
const breathButton = document.getElementById("breath-button");
const breathCountDisplay = document.getElementById("breath-count");

let breathStart = null;
let breathCount = 0;
const breathTarget = 12;
const minHoldDuration = 1500; // ms

let lunarMessages = {};
let ichingMessages = {};
let astrocartoMessages = {};
let absurdMessages = [];

function getMoonPhase() {
  // Your existing moon phase logic here
}

function seededRandom(seed) {
  // Your existing seeded random logic here
}

function pickMessage(array, seed) {
  // Your existing pick message logic here
}

function pickObjectKey(obj, seed) {
  // Your existing pick object key logic here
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

function handleBreathStart() {
  breathStart = Date.now();
  breathButton.textContent = "Holding...";
}

function handleBreathEnd() {
  if (breathStart === null) return;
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
    // *** TEST MODE: No cooldown, no disable ***

    const cycleSeed = Math.floor(Date.now() / 60000); // seed based on current minute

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

    breathCount = 0; // reset for next test cycle
    updateBreathCount();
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

  breathButton.textContent = "Hold spacebar/tap and release with each breath";
  messageContainer.textContent = "Begin your breath cycle.";
  updateBreathCount();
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
