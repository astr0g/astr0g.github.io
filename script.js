// script.js

let breathCount = 0;
let isBreathing = false;
let breathStartTime = null;
let hasDrawn = false;
const lockoutPeriod = 24 * 60 * 1000; // 24 minutes
const lastBreathKey = "lastBreathTimestamp";

const breathButton = document.getElementById("breath-button");
const messageContainer = document.getElementById("message-container");
const breathCountDisplay = document.getElementById("breath-count");

// Simple message set (you can expand this later)
const messages = [
  "You are already here.",
  "The sky is not asking questions.",
  "Nothing is missing. Not even the breath.",
  "The stone knows it is not the mountain.",
  "Today is not a day to think clearly.",
  "You blinked. The universe blinked back.",
  "Inhale. Forget. Exhale. Forgive.",
  "One more breath and you're back where you started."
];

function getRandomMessage() {
  const i = Math.floor(Math.random() * messages.length);
  return messages[i];
}

// Lockout check
const now = Date.now();
const lastTimestamp = localStorage.getItem(lastBreathKey);
if (lastTimestamp && now - parseInt(lastTimestamp) < lockoutPeriod) {
  disableInteraction();
} else {
  enableInteraction();
}

// Enable button + event listeners
function enableInteraction() {
  breathButton.disabled = false;
  breathCountDisplay.textContent = "Begin by holding spacebar or tapping the button as you breathe.";

  // SPACEBAR breath detection
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" && !isBreathing && !hasDrawn) {
      isBreathing = true;
      breathStartTime = Date.now();
      breathButton.classList.add("active");
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "Space" && isBreathing && !hasDrawn) {
      isBreathing = false;
      const duration = Date.now() - breathStartTime;
      if (duration > 300) countBreath();
      breathButton.classList.remove("active");
    }
  });

  // TOUCH / TAP breath detection (mobile)
  breathButton.addEventListener("touchstart", (e) => {
    if (!isBreathing && !hasDrawn) {
      isBreathing = true;
      breathStartTime = Date.now();
    }
  });

  breathButton.addEventListener("touchend", (e) => {
    if (isBreathing && !hasDrawn) {
      isBreathing = false;
      const duration = Date.now() - breathStartTime;
      if (duration > 300) countBreath();
    }
  });
}

function disableInteraction() {
  breathButton.disabled = true;
  messageContainer.textContent = "You've already drawn this breath. Wait until the next breath cycle (~24 min).";
  breathCountDisplay.textContent = "";
}

function countBreath() {
  breathCount++;
  breathCountDisplay.textContent = `Breath count: ${breathCount}`;

  if (breathCount >= 12 && !hasDrawn) {
    hasDrawn = true;
    const msg = getRandomMessage();
    messageContainer.innerHTML = `${msg}<br/><br/><em>(You may return after the breath cycle completes.)</em>`;
    localStorage.setItem(lastBreathKey, Date.now().toString());
    breathButton.disabled = true;
  }
}
