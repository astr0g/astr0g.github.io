const button = document.getElementById('breath-button');
const messageContainer = document.getElementById('message-container');
const breathCountDisplay = document.getElementById('breath-count');
let breathCount = 0;
const targetBreaths = 12;
let held = false;
let lockoutKey = 'lastVisitTime';

async function fetchMessages() {
  const response = await fetch('messages.json');
  const data = await response.json();
  return data;
}

function getElapsedMinutes() {
  const last = localStorage.getItem(lockoutKey);
  if (!last) return Infinity;
  const diff = (Date.now() - parseInt(last)) / 60000;
  return diff;
}

function isCycleLocked() {
  return getElapsedMinutes() < 24;
}

function lockCycle() {
  localStorage.setItem(lockoutKey, Date.now().toString());
}

function displayOracle(messages) {
  const aligned = messages.aligned[Math.floor(Math.random() * messages.aligned.length)];
  const absurd = messages.absurd[Math.floor(Math.random() * messages.absurd.length)];
  messageContainer.innerText = `${aligned}\n\n${absurd}`;
}

function handleCompleteCycle(messages) {
  displayOracle(messages);
  lockCycle();
  button.disabled = true;
  button.innerText = 'Come back later';
  breathCountDisplay.innerText = '';
}

function updateBreathCount() {
  breathCountDisplay.innerText = `Breaths: ${breathCount}/${targetBreaths}`;
}

function handleBreath(messages) {
  if (isCycleLocked()) {
    messageContainer.innerText = 'You are within a breath polarity cycle.\nCome back after 24 minutes.';
    return;
  }

  if (breathCount < targetBreaths) {
    breathCount++;
    updateBreathCount();
    if (breathCount === targetBreaths) {
      handleCompleteCycle(messages);
    }
  }
}

function init(messages) {
  button.addEventListener('mousedown', () => held = true);
  button.addEventListener('mouseup', () => {
    if (held) {
      handleBreath(messages);
      held = false;
    }
  });

  // Touch
  button.addEventListener('touchstart', () => held = true);
  button.addEventListener('touchend', () => {
    if (held) {
      handleBreath(messages);
      held = false;
    }
  });

  // Spacebar
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !held) {
      held = true;
    }
  });

  document.addEventListener('keyup', (e) => {
    if (e.code === 'Space' && held) {
      handleBreath(messages);
      held = false;
    }
  });

  if (isCycleLocked()) {
    button.disabled = true;
    messageContainer.innerText = 'You are within a breath polarity cycle.\nCome back after 24 minutes.';
    button.innerText = 'Come back later';
  }
}

fetchMessages().then(init);
