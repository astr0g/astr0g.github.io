const startButton = document.getElementById("start-button");
const messageContainer = document.getElementById("message-container");
const canvas = document.getElementById("background-canvas");
const ctx = canvas.getContext("2d");

let width, height;

function resizeCanvas() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

// Visual Generator: Inspired Symbol + Time-Based Entropy
function generateVisual(finalMessage) {
  ctx.clearRect(0, 0, width, height);

  const seed = Date.now();
  const text = finalMessage.join(" ");
  const chars = text.length;

  for (let i = 0; i < 150; i++) {
    const angle = (i / 50) * Math.PI * 2;
    const radius = (i % chars) * 2 + (seed % 100);
    const x = width / 2 + radius * Math.cos(angle);
    const y = height / 2 + radius * Math.sin(angle);

    ctx.beginPath();
    ctx.arc(x, y, 2 + (i % 3), 0, 2 * Math.PI);
    ctx.fillStyle = `rgba(${(seed + i) % 255}, ${(i * 3) % 255}, ${(seed * i) % 255}, 0.2)`;
    ctx.fill();
  }
}

function fadeInText(element) {
  element.style.opacity = 1;
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runBreathLoop() {
  startButton.disabled = true;
  messageContainer.innerHTML = "";

  const lunar = "Completion shines with quiet grace.";
  const astro = "Follow your intuition in shadows.";
  const iching = "The wise one acts without striving.";
  const absurd = "Time is just a confused traveler.";

  const finalMessage = [lunar, astro, iching, absurd];
  generateVisual(finalMessage); // generate symbol early

  await delay(1000);
  messageContainer.innerHTML = `<div>🌬 Clearing breath...</div>`;
  fadeInText(messageContainer);
  await delay(2000);

  const phases = ["inhale", "hold", "exhale"];
  for (let i = 0; i < 3; i++) {
    messageContainer.innerHTML = `<div>${phases[i]}...</div>`;
    await delay(3000);
  }

  // Show final message
  messageContainer.innerHTML = `
    <div>${lunar}</div>
    <div>${astro}</div>
    <div>${iching}</div>
    <div><span class="underline">${absurd}</span></div>
  `;
  fadeInText(messageContainer);

  // Re-enable start button
  startButton.disabled = false;
}

startButton.addEventListener("click", runBreathLoop);
