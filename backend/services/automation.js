/**
 * Automation Service
 * ==================
 * This is the "smart" part of AUTO mode.
 * It checks water level against thresholds and decides
 * whether to turn the motor ON or OFF automatically.
 *
 * Think of it like a thermostat — but for water!
 */

const { state, addNotification } = require('../models/systemState');

/**
 * Run automation logic.
 * Called every time new sensor data arrives.
 */
function runAutomation() {
  // Only act in AUTO mode
  if (state.mode !== 'AUTO') return;

  const level = state.waterLevel;
  const { low, high } = state.thresholds;

  // Water is too LOW → turn motor ON to fill tank
  if (level <= low && !state.motorOn) {
    state.motorOn = true;
    addNotification(`⚠️ Low water (${Math.round(level)}%) — Motor turned ON automatically`, 'warning');
    console.log(`[AUTO] Level ${Math.round(level)}% below ${low}% → Motor ON`);
  }

  // Water is HIGH enough → turn motor OFF
  if (level >= high && state.motorOn) {
    state.motorOn = false;
    addNotification(`✅ Tank full (${Math.round(level)}%) — Motor turned OFF automatically`, 'success');
    console.log(`[AUTO] Level ${Math.round(level)}% above ${high}% → Motor OFF`);
  }
}

module.exports = { runAutomation };
