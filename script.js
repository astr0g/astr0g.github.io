let breathCount = 0;
const maxBreaths = 12;
const tapTimestamps = [];

const breathButton = document.getElementById("breath-button");
const breathDisplay = document.getElementById("breath-count");
const messageContainer = document.getElementById("message-container");

breathButton.addEventListener("click", () => {
  if (breathCount < maxBreaths) {
    breathCount++;
    tapTimestamps.push(Date.now());
    breathDisplay.textContent = `Breaths: ${breathCount}/${maxBreaths}`;
  }

  if (breathCount === maxBreaths) {
    breathButton.disabled = true;
    breathDisplay.textContent = "Breath complete. Listening...";
    const seed = generateSeedFromTaps(tapTimestamps);
    showMessageFromSeed(seed);
  }
});

function generateSeedFromTaps(taps) {
  let seed = 0;
  for (let i = 1; i < taps.length; i++) {
    seed += (taps[i] - taps[i - 1]);
  }
  return seed;
}

function showMessageFromSeed(seed) {
  const messages = [
    "You are breathing in moonlight.",
    "This is not a metaphor. It’s a leaf.",
    "There’s an ant crawling through your future.",
    "That was breath number 7 in an ancient count.",
    "Space noticed you.",
    "Silence just echoed back.",
    "The breath is the bridge.",
    "You tapped the root of a forgotten star."
  ];

  const index = seed % messages.length;
  messageContainer.textContent = messages[index];
}
