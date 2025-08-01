// Full hexagrams object from previous message here

const absurdOneLiners = [
  "An ant carries the moon on its back.",
  "Silence is the loudest sound in the forest.",
  "The leaf forgot it was once a seed.",
  "Clouds don't rush, neither should you.",
  "A shadow danced with the light and lost."
];

// Simple mock geo zones by IP country code (replace with real IP geo API call)
const geoZones = {
  "IN": "Sacred",
  "US": "Expansive",
  "CA": "Calm",
  "FR": "Romantic",
  "BR": "Lush",
  // ... add as needed or fallback to "Neutral"
};

// Simplified Nakshatra by lunar day (1–27)
const nakshatras = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
  "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
  "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta",
  "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"
];

function getVisitorCountryCode() {
  // For now, use Intl API for timezone region as fallback:
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (locale) {
      // Extract country part e.g. "America/New_York" -> "US"
      if (locale.includes("America")) return "US";
      if (locale.includes("Asia")) return "IN";
      if (locale.includes("Europe")) return "FR";
      if (locale.includes("Canada")) return "CA";
      if (locale.includes("Brazil")) return "BR";
    }
  } catch {
    // Fallback
  }
  return "Neutral";
}

function getNakshatra() {
  // Very approximate calculation based on day of lunar month
  // We'll fake a lunar day for demo as (current day % 27) + 1
  const lunarDay = (new Date().getDate() % 27) + 1;
  return nakshatras[lunarDay - 1];
}

function getGeoZone(countryCode) {
  return geoZones[countryCode] || "Neutral";
}

function combineInfluences(hexagramNum, geoZone, nakshatra) {
  // Basic combinatory logic: create a theme string
  const hex = hexagrams[hexagramNum] || { name: "Unknown", message: "A mystery awaits." };
  const absurdLine = absurdOneLiners[Math.floor(Math.random() * absurdOneLiners.length)];

  return `Theme: ${hex.name} — ${hex.message}\n` +
         `Energy: ${geoZone}\n` +
         `Archetype: ${nakshatra}\n\n` +
         `${absurdLine}`;
}

// Main breath logic with oracle integration

breathButton.addEventListener("click", () => {
  if (breathCount < maxBreaths) {
    breathCount++;
    tapTimestamps.push(Date.now());
    breathDisplay.textContent = `Breaths: ${breathCount}/${maxBreaths}`;
  }

  if (breathCount === maxBreaths) {
    breathButton.disabled = true;
    breathDisplay.textContent = "Breath complete. Consulting the oracles...";
    const seed = generateSeedFromTaps(tapTimestamps);

    const lastVisit = parseInt(localStorage.getItem('lastVisit')) || 0;
    const now = Date.now();
    const minutesSinceLastVisit = (now - lastVisit) / 60000;

    if (minutesSinceLastVisit < 24) {
      const waitMin = Math.ceil(24 - minutesSinceLastVisit);
      messageContainer.textContent = `The breath polarity cycle is still turning. Please revisit in about ${waitMin} minute${waitMin > 1 ? 's' : ''}.`;
      breathDisplay.textContent = "";
      return;
    }

    localStorage.setItem('lastVisit', now.toString());

    const hexNum = getHexagramNumber(seed);
    const countryCode = getVisitorCountryCode();
    const geoZone = getGeoZone(countryCode);
    const nakshatra = getNakshatra();

    const message = combineInfluences(hexNum, geoZone, nakshatra);
    messageContainer.textContent = message;
    breathDisplay.textContent = "";
  }
});
