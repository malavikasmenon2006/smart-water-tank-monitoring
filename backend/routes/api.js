/**
 * API Routes
 * ==========
 * Routes = the URL paths your frontend can call.
 * Each route points to a controller function.
 *
 * Frontend calls:  GET /api/status
 * Router says:     "Go run getStatus controller"
 * Controller:      Does the work and sends back JSON
 */

const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/apiController');

// Read-only endpoints
router.get('/status', ctrl.getStatus);
router.get('/history', ctrl.getHistory);
router.get('/data', ctrl.getData);

// ESP32 posts sensor data here
router.post('/data', ctrl.postData);

// Motor control
router.post('/motor/on', ctrl.motorOn);
router.post('/motor/off', ctrl.motorOff);

// System configuration
router.post('/mode', ctrl.setMode);
router.post('/thresholds', ctrl.setThresholds);

module.exports = router;
