document.addEventListener("DOMContentLoaded", () => {
  const circle = document.getElementById("breath-circle");
  const messageContainer = document.getElementById("message-container");
  const breathCountDisplay = document.getElementById("breath-count");
  const resetButton = document.getElementById("reset-button");

  let breathCount = 0;
  let inBreathCycle = false;

  function getIChingHexagramSeed() {
    const now = new Date();
    return (now.getHours() * 60 + now.getMinutes()) % 64;
  }

  async function fetchFlatJSON(filename) {
    const res = await fetch(filename);
    return res.json();
  }

  async function generateFinalMessage() {
    try {
      const [lunar, absurd, astrocart] = await Promise.all([
        fetchFlatJSON("lunar.json"),
        fetchFlatJSON("absurd.json"),
        fetchFlatJSON("astrocart.json")
      ]);

      const lunarKeys = Object.keys(lunar);
      const randomLunar = lunarKeys[Math.floor(Math.random() * lunarKeys.length)];

      const randomAbsurd = absurd[Math.floor(Math.random() * absurd.length)];

      const planetKeys = Object.keys(astrocart);
      const seed = getIChingHexagramSeed();
      const selectedPlanet = planetKeys[seed % planetKeys.length];
      const planetHint = astrocart[selectedPlanet].hint;

      messageContainer.innerText = `${lunar[randomLunar]}\n\n${planetHint}\n\n${randomAbsurd}`;
    } catch (err) {
      messageContainer.innerText = "The cosmos sneezed. Try again.";
      console.error(err);
    }
  }

  function startBreathAnimation() {
    if (inBreathCycle) return;

    inBreathCycle = true;
    circle.classList.add("active");
    messageContainer.textContent = "Inhale...";

    setTimeout(() => {
      circle.classList.remove("active");
      messageContainer.textContent = "Exhale...";

      setTimeout(() => {
        breathCount++;
        breathCountDisplay.textContent = `Breath count: ${breathCount}`;

        if (breathCount >= 3) {
          generateFinalMessage();
        } else {
          messageContainer.textContent = "Tap to continue breathing.";
        }

        inBreathCycle = false;
      }, 2000);
    }, 2000);
  }

  circle.addEventListener("click", startBreathAnimation);
  circle.addEventListener("touchstart", startBreathAnimation);

  resetButton.addEventListener("click", () => {
    breathCount = 0;
    inBreathCycle = false;
    messageContainer.textContent = "Tap or click the circle. Breathe slowly, three times.";
    breathCountDisplay.textContent = "";
  });
});
