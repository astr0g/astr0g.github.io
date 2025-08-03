function displayMessages() {
  if (!lunarMessages || !astroMessages || !absurdMessages || !ichingMessages) {
    messageContainer.textContent = 'Something went wrong. Please refresh.';
    return;
  }

  const moonPhase = getMoonPhaseLabel();
  const lunarMsg = pickRandom(lunarMessages[moonPhase]?.aligned || ['Moon is shy.']);
  const astroKey = pickRandomKey(astroMessages);
  const astroHint = astroMessages[astroKey]?.hint || 'The stars say nothing for now.';
  const absurd = pickRandom(absurdMessages.absurd_reflections || ['Reality winks.']);

  // I Ching logic - select today's hexagram or show fallback message
  const ichingKey = getIchingKeyForToday();
  let ichingMsg = "No hexagram today.";
  if (ichingKey && ichingMessages[ichingKey]) {
    const ichingData = ichingMessages[ichingKey];
    ichingMsg = `${ichingData.name}: ${ichingData.direction}`;
  }

  messageContainer.innerHTML = `
    <div>${lunarMsg}</div>
    <div style="margin-top: 10px;">${astroHint}</div>
    <div style="margin-top: 10px; font-weight: bold;">${ichingMsg}</div>
    <div style="margin-top: 20px; font-style: italic;">${absurd}</div>
  `;

  // Reset button text, scale, and opacity for next cycle
  startButton.textContent = 'now';
  startButton.style.opacity = '0.9';
  startButton.style.transform = 'scale(1)';
  startButton.disabled = false; // re-enable button
}
