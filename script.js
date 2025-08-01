document.addEventListener("DOMContentLoaded", () => {
  let breathCount = 0;
  const maxBreaths = 12;
  const tapTimestamps = [];

  const breathButton = document.getElementById("breath-button");
  const breathDisplay = document.getElementById("breath-count");
  const messageContainer = document.getElementById("message-container");

  // Full hexagrams dataset
  const hexagrams = {
    1:  { name: "The Creative", message: "Pure energy, dynamic power." },
    2:  { name: "The Receptive", message: "Yielding strength, nurturing." },
    3:  { name: "Difficulty at the Beginning", message: "Growth through struggle." },
    4:  { name: "Youthful Folly", message: "Learn with humility." },
    5:  { name: "Waiting", message: "Patience in stillness." },
    6:  { name: "Conflict", message: "Resolve through clarity." },
    7:  { name: "The Army", message: "Discipline and unity." },
    8:  { name: "Holding Together", message: "Community and support." },
    9:  { name: "The Taming Power of the Small", message: "Gentle influence." },
    10: { name: "Treading", message: "Cautious progress." },
    11: { name: "Peace", message: "Harmony and prosperity." },
    12: { name: "Standstill", message: "Pause and reflect." },
    13: { name: "Fellowship", message: "Shared purpose." },
    14: { name: "Possession in Great Measure", message: "Abundance and generosity." },
    15: { name: "Modesty", message: "Humility brings success." },
    16: { name: "Enthusiasm", message: "Inspire and uplift." },
    17: { name: "Following", message: "Trust the flow." },
    18: { name: "Work on What Has Been Spoiled", message: "Repair with care." },
    19: { name: "Approach", message: "Open your heart." },
    20: { name: "Contemplation", message: "Observe deeply." },
    21: { name: "Biting Through", message: "Overcome obstacles." },
    22: { name: "Grace", message: "Beauty and elegance." },
    23: { name: "Splitting Apart", message: "Let go with care." },
    24: { name: "Return", message: "Cycles renew, hope rekindles." },
    25: { name: "Innocence", message: "Pure intent." },
    26: { name: "The Taming Power of the Great", message: "Gentle strength." },
    27: { name: "Nourishment", message: "Sustain your spirit." },
    28: { name: "Preponderance of the Great", message: "Balance the weight." },
    29: { name: "The Abysmal", message: "Face your fears." },
    30: { name: "The Clinging", message: "Let your light shine." },
    31: { name: "Influence", message: "Subtle persuasion." },
    32: { name: "Duration", message: "Steady persistence." },
    33: { name: "Retreat", message: "Withdraw with grace." },
    34: { name: "The Power of the Great", message: "Strength in action." },
    35: { name: "Progress", message: "Advance wisely." },
    36: { name: "Darkening of the Light", message: "Protect your spark." },
    37: { name: "The Family", message: "Nurture your circle." },
    38: { name: "Opposition", message: "Respect differences." },
    39: { name: "Obstruction", message: "Find your way." },
    40: { name: "Deliverance", message: "Release and relief." },
    41: { name: "Decrease", message: "Simplify to grow." },
    42: { name: "Increase", message: "Generosity returns." },
    43: { name: "Breakthrough", message: "Clear the path." },
    44: { name: "Coming to Meet", message: "Be open to encounter." },
    45: { name: "Gathering Together", message: "Unite in purpose." },
    46: { name: "Pushing Upward", message: "Strive upward." },
    47: { name: "Oppression", message: "Endure with strength." },
    48: { name: "The Well", message: "Source of renewal." },
    49: { name: "Revolution", message: "Embrace change." },
    50: { name: "The Cauldron", message: "Transform and nourish." },
    51: { name: "The Arousing", message: "Awaken your spirit." },
    52: { name: "Keeping Still", message: "Find your center." },
    53: { name: "Development", message: "Grow patiently." },
    54: { name: "The Marrying Maiden", message: "Adapt with grace." },
    55: { name: "Abundance", message: "Celebrate fullness." },
    56: { name: "The Wanderer", message: "Explore lightly." },
    57: { name: "The Gentle", message: "Soft persistence." },
    58: { name: "The Joyous", message: "Find delight." },
    59: { name: "Dispersion", message: "Let go of tension." },
    60: { name: "Limitation", message: "Boundaries bring freedom." },
    61: { name: "Inner Truth", message: "Listen deeply." },
    62: { name: "Preponderance of the Small", message: "Attention to detail." },
    63: { name: "After Completion", message: "Balance and clarity." },
    64: { name: "Before Completion", message: "Almost there, steady your path." }
  };

  const absurdOneLiners = [
    "An ant carries the moon on its back.",
    "Silence is the loudest sound in the forest.",
    "The leaf forgot it was once a seed.",
    "Clouds don't rush, neither should you.",
    "A shadow danced with the light and lost."
  ];

  const geoZones = {
    "IN": "Sacred",
    "US": "Expansive",
    "CA": "Calm",
    "FR": "Romantic",
    "BR": "Lush"
  };

  const nakshatras = [
    "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
    "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
    "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
    "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta",
    "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"
  ];

  let breathCount = 0;
  const maxBreaths = 12;
  const tapTimestamps = [];

  function getVisitorCountryCode() {
    try {
      const locale = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (locale) {
        if (locale.includes("America")) return "US";
        if (locale.includes("Asia")) return "IN";
        if (locale.includes("Europe")) return "FR";
        if (locale.includes("Canada")) return "CA";
        if (locale.includes("Brazil")) return "BR";
      }
    } catch {
      // fallback
    }
    return "Neutral";
  }

  function getNakshatra() {
    const lunarDay = (new Date().getDate() % 27) + 1;
    return nakshatras[lunarDay - 1];
  }

  function getGeoZone(countryCode) {
    return geoZones[countryCode] || "Neutral";
  }

  function getHexagramNumber(seed) {
    return ((seed % 64) + 1);
  }

  function generateSeedFromTaps(taps) {
    let seed = 0;
    for (let i = 1; i < taps.length; i++) {
      seed += (taps[i] - taps[i - 1]);
    }
    return seed;
  }

  function getTimeUntilNextNadi() {
    const NADI_LENGTH_MS = 24 * 60 * 1000;
    const lastVisit = parseInt(localStorage.getItem('lastVisit')) || 0;
    const now = Date.now();
    const elapsed = now - lastVisit;
    if (elapsed >= NADI_LENGTH_MS) return 0;
    return Math.ceil((NADI_LENGTH_MS - elapsed) / 60000);
  }

  function combineInfluences(hexagramNum, geoZone, nakshatra) {
    const hex = hexagrams[hexagramNum] || { name: "Unknown", message: "A mystery awaits." };
    const absurdLine = absurdOneLiners[Math.floor(Math.random() * absurdOneLiners.length)];

    return `Theme: ${hex.name} — ${hex.message}\n` +
           `Energy: ${geoZone}\n` +
           `Archetype: ${nakshatra}\n\n` +
           `${absurdLine}`;
  }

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
});
