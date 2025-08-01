// Helper: simple seeded random generator
function seededRandom(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

fetch('messages.json')
  .then(response => response.json())
  .then(data => {
    const hour = new Date().getHours();
    let timeOfDay = 'morning';
    if (hour >= 12 && hour < 17) timeOfDay = 'afternoon';
    else if (hour >= 17 || hour < 5) timeOfDay = 'night';

    const messages = data[timeOfDay];
    
    // Create a seed based on date + hour for slow-changing randomness
    const now = new Date();
    const seed = now.getFullYear() + now.getMonth() + now.getDate() + hour;

    // Use seeded random to pick a message index
    const index = Math.floor(seededRandom(seed) * messages.length);
    const message = messages[index];

    document.getElementById('message').textContent = message;
  })
  .catch(err => {
    console.error('Error loading messages:', err);
    document.getElementById('message').textContent = "Welcome. The quiet awaits.";
  });
