/**
 * AquaControl — Frontend Application
 * ====================================
 * This file drives the entire dashboard UI.
 * It is split into modules (objects) for clarity:
 *
 *   Config  → settings (API URL, refresh rates)
 *   State   → local copy of what the backend told us
 *   Tank    → animated tank visual logic
 *   Charts  → Chart.js graph setup and updates
 *   UI      → DOM updates (cards, buttons, badges)
 *   API     → fetch() calls to the backend
 *   App     → control actions (motor on/off, mode, thresholds)
 *   Clock   → live clock in the header
 *   Poller  → the loop that fetches data every 2 seconds
 */

// ═══════════════════════════════════════════════
// CONFIG
// Change API_BASE to match your backend URL.
// If frontend and backend are on the same machine: http://localhost:3000
// ═══════════════════════════════════════════════
const Config = {
  API_BASE: 'http://localhost:3000/api',
  POLL_INTERVAL: 2000,   // How often (ms) to fetch new data
  GRAPH_POINTS: 40,      // How many data points to show on graph
};

// ═══════════════════════════════════════════════
// STATE
// Local mirror of the backend's current state.
// Updated every poll cycle.
// ═══════════════════════════════════════════════
const State = {
  waterLevel: 50,
  distance: 50,
  motorOn: false,
  mode: 'AUTO',
  connected: false,
  thresholds: { low: 20, high: 80 },
  notifications: [],

  // Graph data buffers (arrays of points)
  levelHistory: [],   // { t: 'HH:MM:SS', v: number }
  motorHistory: [],   // { t: 'HH:MM:SS', v: 0 or 1 }
};

// ═══════════════════════════════════════════════
// TANK — Animated Water Visual
// ═══════════════════════════════════════════════
const Tank = {
  waterEl:  document.getElementById('tankWater'),
  pctEl:    document.getElementById('tankPercent'),
  labelEl:  document.getElementById('tankStatusLabel'),

  /**
   * Update the tank fill level and color.
   * @param {number} level - 0 to 100
   */
  update(level) {
    // Set water fill height (CSS percentage of tank height)
    this.waterEl.style.height = `${Math.max(2, level)}%`;

    // Update percent text
    this.pctEl.textContent = `${Math.round(level)}%`;

    // Determine status label and color class
    let statusClass, label, labelColor;

    if (level <= 5) {
      statusClass = 'level-empty'; label = 'EMPTY'; labelColor = 'var(--red)';
    } else if (level <= 20) {
      statusClass = 'level-low';   label = 'LOW';   labelColor = 'var(--red)';
    } else if (level <= 50) {
      statusClass = 'level-medium'; label = 'MEDIUM'; labelColor = 'var(--yellow)';
    } else if (level <= 80) {
      statusClass = 'level-high';  label = 'HIGH';  labelColor = 'var(--accent)';
    } else {
      statusClass = 'level-full';  label = 'FULL';  labelColor = 'var(--green)';
    }

    // Apply color class (remove old classes first)
    this.waterEl.className = `tank-water ${statusClass}`;
    this.labelEl.textContent = label;
    this.labelEl.style.color = labelColor;
  },
};

// ═══════════════════════════════════════════════
// CHARTS — Chart.js graph setup
// ═══════════════════════════════════════════════
const Charts = {
  levelChart: null,
  motorChart: null,

  /**
   * Initialize both charts.
   * Called once on page load.
   */
  init() {
    // ─── Water Level Chart ────────────────────────────
    const levelCtx = document.getElementById('levelChart').getContext('2d');
    this.levelChart = new Chart(levelCtx, {
      type: 'line',
      data: {
        labels: [],       // Time labels (HH:MM:SS)
        datasets: [{
          label: 'Water Level (%)',
          data: [],
          borderColor: '#00c8ff',
          backgroundColor: 'rgba(0, 200, 255, 0.08)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,          // Smooth curve
          pointRadius: 2,
          pointBackgroundColor: '#00c8ff',
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 400 },
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#131920',
            borderColor: '#1e2a35',
            borderWidth: 1,
            titleColor: '#4a6070',
            bodyColor: '#c8d8e8',
            titleFont: { family: 'JetBrains Mono', size: 10 },
            bodyFont: { family: 'JetBrains Mono', size: 11 },
          },
        },
        scales: {
          x: {
            ticks: { color: '#4a6070', font: { family: 'JetBrains Mono', size: 9 }, maxTicksLimit: 8 },
            grid: { color: '#1e2a35' },
          },
          y: {
            min: 0, max: 100,
            ticks: {
              color: '#4a6070',
              font: { family: 'JetBrains Mono', size: 9 },
              callback: v => v + '%',
            },
            grid: { color: '#1e2a35' },
          },
        },
      },
    });

    // ─── Motor Activity Chart ─────────────────────────
    const motorCtx = document.getElementById('motorChart').getContext('2d');
    this.motorChart = new Chart(motorCtx, {
      type: 'bar',
      data: {
        labels: [],
        datasets: [{
          label: 'Motor',
          data: [],
          backgroundColor: (ctx) => {
            // Color each bar: green = ON, dark = OFF
            const v = ctx.dataset.data[ctx.dataIndex];
            return v === 1 ? 'rgba(0, 229, 160, 0.7)' : 'rgba(30, 42, 53, 0.8)';
          },
          borderWidth: 0,
          borderRadius: 2,
          barThickness: 6,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 200 },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => ctx.raw === 1 ? 'Motor: ON' : 'Motor: OFF',
            },
            backgroundColor: '#131920',
            borderColor: '#1e2a35',
            borderWidth: 1,
            titleColor: '#4a6070',
            bodyColor: '#c8d8e8',
            titleFont: { family: 'JetBrains Mono', size: 10 },
            bodyFont: { family: 'JetBrains Mono', size: 11 },
          },
        },
        scales: {
          x: {
            ticks: { color: '#4a6070', font: { family: 'JetBrains Mono', size: 9 }, maxTicksLimit: 8 },
            grid: { color: '#1e2a35' },
          },
          y: {
            min: 0, max: 1,
            ticks: {
              color: '#4a6070',
              font: { family: 'JetBrains Mono', size: 9 },
              callback: v => v === 1 ? 'ON' : 'OFF',
              stepSize: 1,
            },
            grid: { color: '#1e2a35' },
          },
        },
      },
    });
  },

  /**
   * Push a new data point to both charts.
   * Removes oldest point if we have more than Config.GRAPH_POINTS.
   */
  push(timeLabel, levelValue, motorValue) {
    const lc = this.levelChart;
    const mc = this.motorChart;

    // Push new data
    lc.data.labels.push(timeLabel);
    lc.data.datasets[0].data.push(levelValue);
    mc.data.labels.push(timeLabel);
    mc.data.datasets[0].data.push(motorValue ? 1 : 0);

    // Trim to max points
    if (lc.data.labels.length > Config.GRAPH_POINTS) {
      lc.data.labels.shift();
      lc.data.datasets[0].data.shift();
      mc.data.labels.shift();
      mc.data.datasets[0].data.shift();
    }

    // Re-render
    lc.update('none'); // 'none' = skip animation for speed
    mc.update('none');
  },
};

// ═══════════════════════════════════════════════
// UI — DOM update helpers
// ═══════════════════════════════════════════════
const UI = {
  /**
   * Refresh all UI elements from current State values.
   */
  update() {
    const s = State;

    // ─── Metric Cards ─────────────────────────────────
    document.getElementById('metricLevel').innerHTML =
      `${s.waterLevel.toFixed(1)}<span class="metric-unit">%</span>`;
    document.getElementById('metricDist').innerHTML =
      `${s.distance}<span class="metric-unit">cm</span>`;
    document.getElementById('metricMotor').textContent = s.motorOn ? 'ON' : 'OFF';
    document.getElementById('metricMotor').style.color = s.motorOn ? 'var(--green)' : 'var(--red)';
    document.getElementById('metricMode').textContent = s.mode;
    document.getElementById('metricMode').style.color = s.mode === 'AUTO' ? 'var(--accent)' : 'var(--yellow)';

    // ─── Connection Badge ─────────────────────────────
    const badge = document.getElementById('connectionBadge');
    const label = document.getElementById('connLabel');
    if (s.connected) {
      badge.className = 'connection-badge connected';
      label.textContent = 'ONLINE';
    } else {
      badge.className = 'connection-badge disconnected';
      label.textContent = 'OFFLINE';
    }

    // ─── Mode Pill ────────────────────────────────────
    const pill = document.getElementById('modePill');
    pill.textContent = s.mode;
    pill.className = s.mode === 'MANUAL' ? 'mode-pill manual' : 'mode-pill';

    // ─── Button Active States ────────────────────────
    document.getElementById('btnMotorOn').classList.toggle('active', s.motorOn);
    document.getElementById('btnMotorOff').classList.toggle('active', !s.motorOn);
    document.getElementById('btnAutoMode').classList.toggle('active', s.mode === 'AUTO');
    document.getElementById('btnManualMode').classList.toggle('active', s.mode === 'MANUAL');

    // ─── Notifications ────────────────────────────────
    this.renderNotifications(s.notifications);
  },

  renderNotifications(notifs) {
    const el = document.getElementById('notifList');
    if (!notifs || notifs.length === 0) {
      el.innerHTML = '<div class="notif-empty">No events yet...</div>';
      return;
    }
    el.innerHTML = notifs.slice(0, 10).map(n => {
      const t = new Date(n.time).toLocaleTimeString();
      return `<div class="notif-item ${n.type}">
        <div class="notif-msg">${n.message}</div>
        <div class="notif-time">${t}</div>
      </div>`;
    }).join('');
  },
};

// ═══════════════════════════════════════════════
// API — fetch() wrappers for backend endpoints
// ═══════════════════════════════════════════════
const API = {
  async get(path) {
    const res = await fetch(`${Config.API_BASE}${path}`);
    return res.json();
  },

  async post(path, body = {}) {
    const res = await fetch(`${Config.API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return res.json();
  },
};

// ═══════════════════════════════════════════════
// CLOCK
// ═══════════════════════════════════════════════
const Clock = {
  el: document.getElementById('headerTime'),
  start() {
    setInterval(() => {
      this.el.textContent = new Date().toLocaleTimeString();
    }, 1000);
  },
};

// ═══════════════════════════════════════════════
// POLLER — main data fetch loop
// ═══════════════════════════════════════════════
const Poller = {
  start() {
    this.poll(); // immediate first poll
    setInterval(() => this.poll(), Config.POLL_INTERVAL);
  },

  async poll() {
    try {
      const data = await API.get('/status');

      // Update local state from backend response
      State.waterLevel    = data.waterLevel;
      State.distance      = data.distance;
      State.motorOn       = data.motorOn;
      State.mode          = data.mode;
      State.connected     = data.connected;
      State.thresholds    = data.thresholds;
      State.notifications = data.notifications;

      // Update tank visual
      Tank.update(State.waterLevel);

      // Push to graphs
      const t = new Date().toLocaleTimeString();
      Charts.push(t, State.waterLevel, State.motorOn);

      // Update all DOM elements
      UI.update();

    } catch (err) {
      // If we can't reach backend, show disconnected
      State.connected = false;
      UI.update();
      console.warn('[Poller] Could not reach backend:', err.message);
    }
  },
};

// ═══════════════════════════════════════════════
// APP — public control actions (called by buttons)
// ═══════════════════════════════════════════════
const App = {
  async motorOn() {
    try {
      await API.post('/motor/on');
      console.log('Motor → ON');
    } catch (e) { console.error(e); }
  },

  async motorOff() {
    try {
      await API.post('/motor/off');
      console.log('Motor → OFF');
    } catch (e) { console.error(e); }
  },

  async setMode(mode) {
    try {
      await API.post('/mode', { mode });
      console.log('Mode →', mode);
    } catch (e) { console.error(e); }
  },

  updateSliderDisplay(type, value) {
    // Live slider label update (before applying)
    document.getElementById(type === 'low' ? 'lowVal' : 'highVal').textContent = `${value}%`;
  },

  async applyThresholds() {
    const low  = parseInt(document.getElementById('sliderLow').value);
    const high = parseInt(document.getElementById('sliderHigh').value);

    if (low >= high) {
      alert('Low threshold must be less than High threshold!');
      return;
    }

    try {
      await API.post('/thresholds', { low, high });
      console.log('Thresholds applied:', { low, high });
    } catch (e) { console.error(e); }
  },
};

// ═══════════════════════════════════════════════
// BOOT — initialize everything
// ═══════════════════════════════════════════════
window.addEventListener('DOMContentLoaded', () => {
  Clock.start();     // Start live clock
  Charts.init();     // Set up Chart.js graphs
  Poller.start();    // Start fetching data from backend
  console.log('🚀 AquaControl dashboard initialized');
});
