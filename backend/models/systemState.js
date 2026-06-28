/**
 * System State (In-Memory Database)
 * ==================================
 * Think of this as the "brain" of our system.
 * All current values and history live here.
 * In a real production app, you'd use MongoDB or PostgreSQL.
 * For now, it's just a JavaScript object in RAM.
 */

const state = {
  // ── Sensor Data ─────────────────────────────────────────────────────────
  waterLevel: 50,        // Current water level (0–100%)
  distance: 50,          // Raw ultrasonic sensor distance in cm

  // ── Device Status ────────────────────────────────────────────────────────
  motorOn: false,        // Is the pump/motor running?
  mode: 'AUTO',          // 'AUTO' or 'MANUAL'
  connected: true,       // Is ESP32 connected?
  lastSeen: new Date(),  // Last time we got data from ESP32

  // ── Automation Thresholds ────────────────────────────────────────────────
  thresholds: {
    low: 20,             // Below this → motor turns ON automatically
    high: 80,            // Above this → motor turns OFF automatically
  },

  // ── History Log (last 100 entries) ──────────────────────────────────────
  history: [],           // Array of { time, level, motorOn, event }

  // ── Notifications ────────────────────────────────────────────────────────
  notifications: [],     // Array of { time, message, type }
};

/**
 * Add a history record.
 * We keep max 200 entries to avoid memory bloat.
 */
function addHistory(level, motorOn, event = null) {
  state.history.unshift({
    time: new Date().toISOString(),
    level: Math.round(level),
    motorOn,
    event,
  });
  if (state.history.length > 200) state.history.pop();
}

/**
 * Add a notification message.
 */
function addNotification(message, type = 'info') {
  state.notifications.unshift({
    time: new Date().toISOString(),
    message,
    type, // 'info' | 'warning' | 'danger' | 'success'
  });
  if (state.notifications.length > 50) state.notifications.pop();
}

module.exports = { state, addHistory, addNotification };
