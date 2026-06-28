/**
 * Fake Sensor Simulator
 * =====================
 * This mimics an ESP32 sending sensor data every 2 seconds.
 * When you connect real hardware, you just REMOVE this file
 * and the ESP32 will POST to /api/data directly instead.
 *
 * The simulation:
 * - Slowly changes water level up/down (like a real tank)
 * - If motor is ON → level increases (filling)
 * - If motor is OFF → level slowly decreases (usage/leak)
 */

const { state, addHistory } = require('../models/systemState');
const { runAutomation } = require('./automation');

let direction = 1; // 1 = filling, -1 = draining

function tick() {
  // Motor ON → water rises (faster)
  // Motor OFF → water drains (slower, simulating consumption)
  const rate = state.motorOn ? 1.5 : -0.5;

  // Add some natural randomness (like real sensor noise)
  const noise = (Math.random() - 0.5) * 0.8;

  state.waterLevel = Math.max(0, Math.min(100, state.waterLevel + rate + noise));
  state.distance = Math.round(100 - state.waterLevel); // Ultrasonic measures from top
  state.lastSeen = new Date();
  state.connected = true;

  // Save this moment to history
  addHistory(state.waterLevel, state.motorOn);

  // Run automation logic (checks if we need to toggle motor in AUTO mode)
  runAutomation();
}

function start() {
  console.log('🔁 Fake sensor simulator started (2s interval)');
  setInterval(tick, 2000);
}

module.exports = { start };
