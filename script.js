document.addEventListener("DOMContentLoaded", () => {
  const circle = document.getElementById("breath-circle");
  const messageContainer = document.getElementById("message-container");
  const breathCountDisplay = document.getElementById("breath-count");
  const resetButton = document.getElementById("reset-button");

  let breathCount = 0;
  let inBreathCycle = false;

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
          messageContainer.textContent = "Cycle complete. Sit with it.";
        } else {
          messageContainer.textContent = "Tap to continue breathing.";
        }

        inBreathCycle = false;
      }, 2000);
    }, 2000);
  }

  circle.addEventListener("pointerdown", startBreathAnimation);

  resetButton.addEventListener("click", () => {
    breathCount = 0;
    inBreathCycle = false;
    messageContainer.textContent = "Tap or click the circle. Breathe slowly, three times.";
    breathCountDisplay.textContent = "";
  });
});
