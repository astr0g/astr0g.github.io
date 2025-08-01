let breathCount = 0;
let breathStart = null;
let messageShown = false;

const messageContainer = document.getElementById("message-container");
const breathCountDisplay = document.getElementById("breath-count");
const breathButton = document.getElementById("breath-button");

const MIN_HOLD_DURATION = 2000; // in ms
const REQUIRED_BREATHS = 12;

function showFinalMessage() {
  const mainMessage = "You are exactly where you are meant to be.";
  const orientationHint = "Breath polarity will shift — return when the current tide turns.";
  const absurdLine = "Even the moon forgets its script sometimes.";

  messageContainer.innerHTML = `
    <div style="margin-bottom: 1em;">${mainMessage}</div>
    <div style="font-size: 0.9em; color: #666; margin-bottom: 1em;">${orientationHint}</div>
    <div style="font-style: italic;">${absurdLine}</div>
  `;
  breathButton.style.display = "none";
  breathCountDisplay.textContent = "";
  messageShown = true;
}

function countBreath() {
  if (messageShown) return;
  breathCount++;
  breathCountDisplay.textContent = `Breaths: ${breathCount} / ${REQUIRED_BREATHS}`;
  if (breathCount >= REQUIRED_BREATHS) {
    showFinalMessage();
  }
}

// Mobile Tap Support
breathButton.addEventListener("click", () => {
  if (messageShown) return;
  countBreath();
});

// Desktop Key Hold (Spacebar)
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && breathStart === null && !messageShown) {
    breathStart = Date.now();
  }
});

document.addEventListener("keyup", (e) => {
  if (e.code === "Space" && breathStart !== null && !messageShown) {
    const heldTime = Date.now() - breathStart;
    breathStart = null;
    if (heldTime >= MIN_HOLD_DURATION) {
      countBreath();
    } else {
      breathCountDisplay.textContent = "Hold the spacebar longer to count a breath.";
    }
  }
});
