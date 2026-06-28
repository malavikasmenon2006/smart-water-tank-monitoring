/**
 * API Controllers
 * ===============
 * Controllers handle the logic for each API endpoint.
 * They read from / write to the system state,
 * and send back a JSON response to the frontend.
 *
 * Think of controllers as the "manager" — the routes
 * point traffic here, and the controllers do the work.
 */

const { state, addHistory, addNotification } = require('../models/systemState');
const { runAutomation } = require('../services/automation');

// ─── GET /api/status ──────────────────────────────────────────────────────────
// Returns a snapshot of the current system state
function getStatus(req, res) {
  res.json({
    waterLevel: Math.round(state.waterLevel * 10) / 10,
    distance: state.distance,
    motorOn: state.motorOn,
    mode: state.mode,
    connected: state.connected,
    lastSeen: state.lastSeen,
    thresholds: state.thresholds,
    notifications: state.notifications.slice(0, 10), // Last 10 only
  });
}

// ─── GET /api/history ─────────────────────────────────────────────────────────
// Returns the last N data points for the graph
function getHistory(req, res) {
  const limit = parseInt(req.query.limit) || 60;
  res.json(state.history.slice(0, limit).reverse()); // oldest first for charts
}

// ─── GET /api/data ────────────────────────────────────────────────────────────
// Simple current data endpoint (used by ESP32-style polling)
function getData(req, res) {
  res.json({
    waterLevel: state.waterLevel,
    motorOn: state.motorOn,
    mode: state.mode,
  });
}

// ─── POST /api/data ───────────────────────────────────────────────────────────
// ESP32 posts sensor readings here
// Body: { waterLevel: 45.2, distance: 54.8 }
function postData(req, res) {
  const { waterLevel, distance } = req.body;

  if (waterLevel === undefined) {
    return res.status(400).json({ error: 'Missing waterLevel in body' });
  }

  state.waterLevel = Math.max(0, Math.min(100, parseFloat(waterLevel)));
  state.distance = distance || (100 - state.waterLevel);
  state.lastSeen = new Date();
  state.connected = true;

  addHistory(state.waterLevel, state.motorOn);
  runAutomation();

  res.json({ ok: true, received: { waterLevel: state.waterLevel } });
}

// ─── POST /api/motor/on ───────────────────────────────────────────────────────
function motorOn(req, res) {
  state.motorOn = true;
  state.mode = 'MANUAL'; // Manual action switches to MANUAL mode
  addNotification('🔧 Motor turned ON manually', 'info');
  addHistory(state.waterLevel, true, 'MOTOR_ON');
  res.json({ ok: true, motorOn: true });
}

// ─── POST /api/motor/off ──────────────────────────────────────────────────────
function motorOff(req, res) {
  state.motorOn = false;
  state.mode = 'MANUAL';
  addNotification('🔧 Motor turned OFF manually', 'info');
  addHistory(state.waterLevel, false, 'MOTOR_OFF');
  res.json({ ok: true, motorOn: false });
}

// ─── POST /api/mode ───────────────────────────────────────────────────────────
// Body: { mode: "AUTO" } or { mode: "MANUAL" }
function setMode(req, res) {
  const { mode } = req.body;
  if (!['AUTO', 'MANUAL'].includes(mode)) {
    return res.status(400).json({ error: 'Mode must be AUTO or MANUAL' });
  }
  state.mode = mode;
  addNotification(`⚙️ Mode changed to ${mode}`, 'info');
  res.json({ ok: true, mode });
}

// ─── POST /api/thresholds ─────────────────────────────────────────────────────
// Body: { low: 20, high: 80 }
function setThresholds(req, res) {
  const { low, high } = req.body;
  if (low === undefined || high === undefined) {
    return res.status(400).json({ error: 'Provide both low and high values' });
  }
  if (low >= high) {
    return res.status(400).json({ error: 'Low threshold must be less than high' });
  }
  state.thresholds = { low: parseFloat(low), high: parseFloat(high) };
  addNotification(`📐 Thresholds set: LOW=${low}%, HIGH=${high}%`, 'info');
  res.json({ ok: true, thresholds: state.thresholds });
}

module.exports = { getStatus, getHistory, getData, postData, motorOn, motorOff, setMode, setThresholds };
