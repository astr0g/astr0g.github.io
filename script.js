document.addEventListener("DOMContentLoaded", () => {
  let breathCount = 0;
  const maxBreaths = 12;

  const breathButton = document.getElementById("breath-button");
  const breathDisplay = document.getElementById("breath-count");
  const messageContainer = document.getElementById("message-container");

  breathButton.addEventListener("click", () => {
    if (breathCount < maxBreaths) {
      breathCount++;
      breathDisplay.textContent = `Breaths: ${breathCount} / ${maxBreaths}`;
      messageContainer.textContent = "Keep going...";
    }
    if (breathCount === maxBreaths) {
      breathButton.disabled = true;
      messageContainer.textContent = "Breath complete. You can add oracle logic now.";
    }
  });
});
