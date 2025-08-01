let breathStarted = false;
let breathHandled = false;
let breathStartTime = 0;
let messages = null;

const messageContainer = document.getElementById('message-container');
const breathButton = document.getElementById('breath-button');
const breathCount = document.getElementById('breath-count');

const MIN_HOLD_DURATION = 2000; // ms
const BREATH_CYCLE_MINUTES = .01; //24 changes to.01 for testing
const LOCAL_STORAGE_KEY = 'lastBreathTimestamp';

// Update button and initial text
breathButton.textContent = "Breathe";
messageContainer.textContent = "Hold button with each breath. (spacebar on keyboard)";

// Fetch messages.json
fetch('messages.json')
  .then(response => response.json())
  .then(data => {
    messages = data;
  })
  .catch(() => {
    messages = {
      guidanceMessages: ["Sit quietly, messages unavailable."],
      absurdClosers: ["The cosmic toaster is off."]
    };
  });

// Seed based on date & hour
function generateSeed() {
  const now = new Date();
  return now.getFullYear() + now.getMonth() + now.getDate() + now.getHours();
}

// Simple seeded random
function seededRandom(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function getMessage() {
  if (!messages) return "Loading messages... please wait.";

  const seed = generateSeed();
  const rand1 = seededRandom(seed);
  const rand2 = seededRandom(seed + 1);

  const guide = messages.guidanceMessages[Math.floor(rand1 * messages.guidanceMessages.length)];
  const absurd = messages.absurdClosers[Math.floor(rand2 * messages.absurdClosers.length)];

  return `${guide}\n\n${absurd}`;
}

// Check if current time is within breath polarity cycle window
function isWithinBreathCycle() {
  const last = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!last) return false;
  const lastTime = new Date(parseInt(last));
  const now = new Date();
  const diffMinutes = (now - lastTime) / 1000 / 60;
  return diffMinutes < BREATH_CYCLE_MINUTES;
}

function handleBreathCompletion() {
  if (breathHandled) return;
  breathHandled = true;

  // Save timestamp to localStorage
  localStorage.setItem(LOCAL_STORAGE_KEY, Date.now().toString());

  const message = getMessage();

  // Format output with center alignment & spacing
  messageContainer.innerHTML = message
    .split('\n\n')
    .map(line => `<div style="margin: 1em 0;">${line}</div>`)
    .join('');

  breathCount.textContent = "Come back after this breath polarity cycle (~24 minutes).";
  breathButton.style.display = 'none';
}

// On page load, check if user already did breath this cycle
window.addEventListener('load', () => {
  if (isWithinBreathCycle()) {
    breathHandled = true;
    breathButton.style.display = 'none';
    messageContainer.textContent = "You’ve completed this for the current breath polarity cycle. Please come back after ~24 minutes.";
    breathCount.textContent = "";
  }
});

// Mobile tap support
breathButton.addEventListener('pointerdown', () => {
  if (breathHandled) return;
  breathStarted = true;
  breathStartTime = Date.now();
});

breathButton.addEventListener('pointerup', () => {
  if (!breathStarted || breathHandled) return;

  const heldTime = Date.now() - breathStartTime;
  breathStarted = false;

  if (heldTime >= MIN_HOLD_DURATION) {
    handleBreathCompletion();
  } else {
    breathCount.textContent = "Hold the button longer to count a breath.";
  }
});

// Spacebar key press support
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !breathStarted && !breathHandled) {
    breathStarted = true;
    breathStartTime = Date.now();
  }
});

document.addEventListener('keyup', (e) => {
  if (e.code === 'Space' && breathStarted && !breathHandled) {
    const heldTime = Date.now() - breathStartTime;
    breathStarted = false;

    if (heldTime >= MIN_HOLD_DURATION) {
      handleBreathCompletion();
    } else {
      breathCount.textContent = "Hold the button longer to count a breath.";
    }
  }
});
