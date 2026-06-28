/**
 * Smart Water Level Monitoring System - Backend Server
 * ====================================================
 * This is the MAIN entry point for our backend.
 * It sets up Express (a web framework for Node.js),
 * connects all our routes (API endpoints),
 * and starts the fake sensor data simulation.
 *
 * Run with: node server.js
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = 3000;

// ─── Middleware ────────────────────────────────────────────────────────────────
// Middleware = code that runs before your route handlers
app.use(cors());                    // Allow frontend (different port) to talk to backend
app.use(express.json());            // Parse incoming JSON request bodies

// __dirname = the folder where server.js lives (backend/)
// We go one level up (..) then into frontend/
// This ALWAYS works no matter where you run "node server.js" from
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ─── Routes ──────────────────────────────────────────────────────────────────
// Routes = URL paths the frontend can call
const apiRoutes = require('./routes/api');
app.use('/api', apiRoutes);

// ─── Start Simulator ─────────────────────────────────────────────────────────
// This generates fake sensor data every 2 seconds (until real ESP32 is connected)
const simulator = require('./services/simulator');
simulator.start();

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Smart Water System Backend running!`);
  console.log(`📡 Server: http://localhost:${PORT}`);
  console.log(`🌊 Dashboard: http://localhost:${PORT}/index.html`);
  console.log(`📊 API: http://localhost:${PORT}/api/status\n`);
});
