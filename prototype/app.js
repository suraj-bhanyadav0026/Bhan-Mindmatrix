/**
 * BHAN MINDMATRIX — High-Fidelity Interactive Prototype Controller
 * Powers live navigation, interactive mini-game mechanics, telemetry logging,
 * dynamic cognitive radar visualization, and synthetic data analytics.
 */

// Global State
const state = {
  activeView: 'landing',
  student: {
    name: 'Explorer Bhan',
    grade: 'Grade 8',
    level: 7,
    xp: 2450,
    nextLevelXp: 3000,
    streakDays: 5,
    avatar: 'astronaut-cyan'
  },
  game: {
    id: 'pattern-detective',
    title: 'Pattern Detective',
    subject: 'math',
    tier: 3,
    active: false,
    startTime: null,
    lastInteractionTime: null,
    activeTimeMs: 0,
    idleTimeMs: 0,
    hintViewingTimeMs: 0,
    hintModalOpenedAt: null,
    timerInterval: null,
    elapsedSeconds: 0,
    attempts: [],
    hintsUsed: 0,
    maxHints: 3,
    currentHintLevel: 0,
    solved: false,
    isSubmitting: false, // Debounce guard against rapid duplicates
    correctAnswer: 81
  },
  researcher: {
    iqrMultiplier: 1.5,
    totalEvents: 14820,
    meanLatency: 7.2,
    medianLatency: 6.1
  }
};

// Hints Catalogue for Pattern Detective
const gameHints = [
  { level: 1, text: "Observe the growth rate between each step. Is it addition or multiplication?" },
  { level: 2, text: "Notice that 3 × 3 = 9, and 9 × 3 = 27. Test multiplying 27 by 3." },
  { level: 3, text: "Calculate 27 × 3 = 81. Check if 81 × 3 equals 243." }
];

// Document Ready Initialization
document.addEventListener('DOMContentLoaded', () => {
  setupNavigation();
  setupGameEngine();
  drawCognitiveRadar();
  drawLatencyDistribution();
  setupResearcherControls();
});

// View Navigation & Router
function setupNavigation() {
  const roleButtons = document.querySelectorAll('.role-btn');
  roleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetView = btn.dataset.view;
      switchView(targetView);
    });
  });

  // Action buttons
  document.querySelectorAll('[data-nav-target]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const target = el.dataset.navTarget;
      switchView(target);
    });
  });
}

function switchView(viewId) {
  state.activeView = viewId;
  
  // Update views
  document.querySelectorAll('.view-section').forEach(sec => {
    sec.classList.remove('active');
  });
  const activeSec = document.getElementById(`view-${viewId}`);
  if (activeSec) {
    activeSec.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Update Nav Buttons
  document.querySelectorAll('.role-btn').forEach(btn => {
    if (btn.dataset.view === viewId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Re-draw canvas graphs if switching to relevant views
  if (viewId === 'student-profile') {
    setTimeout(drawCognitiveRadar, 50);
  } else if (viewId === 'researcher-dashboard') {
    setTimeout(drawLatencyDistribution, 50);
  }
}

// ==========================================================================
// GAME ENGINE: PATTERN DETECTIVE (Playable Interactive Prototype)
// ==========================================================================
function setupGameEngine() {
  const launchBtn = document.getElementById('btn-launch-game');
  if (launchBtn) {
    launchBtn.addEventListener('click', startGameSession);
  }

  const hintBtn = document.getElementById('btn-request-hint');
  if (hintBtn) {
    hintBtn.addEventListener('click', requestHint);
  }

  const hintCloseBtn = document.getElementById('btn-close-hint');
  if (hintCloseBtn) {
    hintCloseBtn.addEventListener('click', closeHintModal);
  }

  const restartBtn = document.getElementById('btn-play-again');
  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      document.getElementById('modal-feedback').classList.remove('active');
      startGameSession();
    });
  }

  // Active vs Idle Heartbeat Tracker
  window.addEventListener('mousemove', recordUserActivity);
  window.addEventListener('keydown', recordUserActivity);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.game.active) {
      state.game.lastInteractionTime = null; // Mark as idle
    }
  });
}

function recordUserActivity() {
  if (state.game.active && !state.game.solved) {
    state.game.lastInteractionTime = Date.now();
  }
}

function startGameSession() {
  switchView('game-arena');
  const now = Date.now();
  state.game.active = true;
  state.game.startTime = now;
  state.game.lastInteractionTime = now;
  state.game.activeTimeMs = 0;
  state.game.idleTimeMs = 0;
  state.game.hintViewingTimeMs = 0;
  state.game.hintModalOpenedAt = null;
  state.game.elapsedSeconds = 0;
  state.game.attempts = [];
  state.game.hintsUsed = 0;
  state.game.currentHintLevel = 0;
  state.game.solved = false;
  state.game.isSubmitting = false;

  // Reset UI Slots
  const slot = document.getElementById('puzzle-slot-target');
  if (slot) {
    slot.textContent = '?';
    slot.className = 'puzzle-node active-slot';
  }

  // Clear Attempt Log Table
  updateAttemptTable();

  // Reset Timer
  if (state.game.timerInterval) clearInterval(state.game.timerInterval);
  state.game.timerInterval = setInterval(() => {
    state.game.elapsedSeconds++;
    const currentTime = Date.now();
    
    // If hint is open, accumulate hint viewing time
    if (state.game.hintModalOpenedAt) {
      state.game.hintViewingTimeMs += 1000;
    } else if (state.game.lastInteractionTime && (currentTime - state.game.lastInteractionTime < 4000)) {
      // User interacted within last 4s -> Active solving time
      state.game.activeTimeMs += 1000;
    } else {
      // Inactive / idle
      state.game.idleTimeMs += 1000;
    }

    const timerDisplay = document.getElementById('game-timer-display');
    if (timerDisplay) {
      const mins = String(Math.floor(state.game.elapsedSeconds / 60)).padStart(2, '0');
      const secs = String(state.game.elapsedSeconds % 60).padStart(2, '0');
      timerDisplay.textContent = `⏱️ ${mins}:${secs}`;
    }
  }, 1000);

  // Render Clickable Choice Tiles
  renderChoiceTiles([54, 81, 72, 90]);
}

function renderChoiceTiles(tiles) {
  const tray = document.getElementById('choice-tiles-tray');
  if (!tray) return;
  tray.innerHTML = '';

  tiles.forEach(val => {
    const tile = document.createElement('div');
    tile.className = 'choice-tile';
    tile.textContent = val;
    tile.onclick = () => submitAttempt(val);
    tray.appendChild(tile);
  });
}

function submitAttempt(val) {
  if (state.game.solved) return;

  // Anti-Duplication Debounce Lock
  if (state.game.isSubmitting) return;
  state.game.isSubmitting = true;
  setTimeout(() => { state.game.isSubmitting = false; }, 400);

  const now = Date.now();
  const totalDurationSec = state.game.elapsedSeconds;
  const activeSec = (state.game.activeTimeMs / 1000).toFixed(1);
  const idleSec = (state.game.idleTimeMs / 1000).toFixed(1);
  const hintSec = (state.game.hintViewingTimeMs / 1000).toFixed(1);
  const isCorrect = (val === state.game.correctAnswer);
  const attemptNum = state.game.attempts.length + 1;

  // Immutable Attempt Record with Disaggregated Timing
  const attemptRecord = {
    attemptNumber: attemptNum,
    submittedValue: val,
    isCorrect: isCorrect,
    totalDurationSec: totalDurationSec,
    activeTimeSec: activeSec,
    idleTimeSec: idleSec,
    hintTimeSec: hintSec,
    hintsUsedAtSubmission: state.game.hintsUsed,
    timestamp: new Date().toLocaleTimeString()
  };

  state.game.attempts.push(attemptRecord);
  updateAttemptTable();

  const slot = document.getElementById('puzzle-slot-target');

  if (isCorrect) {
    state.game.solved = true;
    clearInterval(state.game.timerInterval);
    if (slot) {
      slot.textContent = val;
      slot.className = 'puzzle-node solved';
    }
    showFeedbackModal(true, val, attemptNum, totalDurationSec, activeSec);
  } else {
    // Shake effect on error
    if (slot) {
      slot.textContent = val;
      slot.style.borderColor = '#f43f5e';
      setTimeout(() => {
        slot.textContent = '?';
        slot.style.borderColor = '#0284c7';
      }, 700);
    }
  }
}

function updateAttemptTable() {
  const tbody = document.getElementById('telemetry-attempts-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  state.game.attempts.forEach(att => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="padding: 6px 10px; border-bottom: 1px solid #e2e8f0; font-weight:700;">#${att.attemptNumber}</td>
      <td style="padding: 6px 10px; border-bottom: 1px solid #e2e8f0; font-family: monospace;">${att.submittedValue}</td>
      <td style="padding: 6px 10px; border-bottom: 1px solid #e2e8f0; color: ${att.isCorrect ? '#10b981' : '#f43f5e'}; font-weight:700;">
        ${att.isCorrect ? '✓ CORRECT' : '✗ INCORRECT'}
      </td>
      <td style="padding: 6px 10px; border-bottom: 1px solid #e2e8f0; font-family: monospace;">${att.activeTimeSec}s</td>
      <td style="padding: 6px 10px; border-bottom: 1px solid #e2e8f0; font-family: monospace; color: #64748b;">${att.idleTimeSec}s</td>
      <td style="padding: 6px 10px; border-bottom: 1px solid #e2e8f0; font-family: monospace; color: #d97706;">${att.hintTimeSec}s</td>
      <td style="padding: 6px 10px; border-bottom: 1px solid #e2e8f0; font-family: monospace;">${att.totalDurationSec}s</td>
      <td style="padding: 6px 10px; border-bottom: 1px solid #e2e8f0; color: #64748b;">${att.timestamp}</td>
    `;
    tbody.appendChild(tr);
  });
}

function requestHint() {
  if (state.game.currentHintLevel >= state.game.maxHints) return;
  state.game.currentHintLevel++;
  state.game.hintsUsed++;
  state.game.hintModalOpenedAt = Date.now();

  const hintObj = gameHints[state.game.currentHintLevel - 1];
  const hintTextEl = document.getElementById('hint-content-text');
  const hintBadgeEl = document.getElementById('hint-level-badge');
  if (hintTextEl) hintTextEl.textContent = hintObj.text;
  if (hintBadgeEl) hintBadgeEl.textContent = `Hint Level ${hintObj.level} of 3`;

  document.getElementById('modal-hint').classList.add('active');
}

function closeHintModal() {
  state.game.hintModalOpenedAt = null;
  document.getElementById('modal-hint').classList.remove('active');
}

function showFeedbackModal(isCorrect, val, attemptNum, totalSec, activeSec) {
  const modal = document.getElementById('modal-feedback');
  const earnedXp = attemptNum === 1 ? 75 : 40;
  
  document.getElementById('feedback-title').textContent = 'Hypothesis Proven! 🎉';
  document.getElementById('feedback-desc').textContent = 
    `Outstanding reasoning! You correctly identified 81 as 27 × 3 in ${totalSec}s total (${activeSec}s active solving time).`;
  document.getElementById('feedback-xp-gain').textContent = `+${earnedXp} XP Awarded!`;
  document.getElementById('feedback-attempt-stat').textContent = `Solved in Attempt #${attemptNum}`;
  document.getElementById('feedback-adaptive-note').textContent = 
    `Adaptive System Decision: Accuracy = ${(100/attemptNum).toFixed(0)}% at Tier 3. Difficulty maintained with +1 Challenge Variance.`;

  modal.classList.add('active');
}

// ==========================================================================
// VISUALIZATION: COGNITIVE SKILL FINGERPRINT RADAR (Canvas 2D)
// ==========================================================================
function drawCognitiveRadar() {
  const canvas = document.getElementById('cognitiveRadarCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(centerX, centerY) - 40;

  ctx.clearRect(0, 0, width, height);

  const skills = [
    { name: 'Pattern Recognition', val: 0.88 },
    { name: 'Numerical Reasoning', val: 0.82 },
    { name: 'Logical Deduction', val: 0.91 },
    { name: 'Spatial Rotation', val: 0.74 },
    { name: 'Algorithmic Logic', val: 0.95 },
    { name: 'Classification', val: 0.78 },
    { name: 'Processing Speed', val: 0.85 },
    { name: 'Cognitive Flexibility', val: 0.80 }
  ];

  const total = skills.length;
  const angleStep = (Math.PI * 2) / total;

  // Background Web concentric polygons
  for (let level = 1; level <= 5; level++) {
    const r = (radius / 5) * level;
    ctx.beginPath();
    for (let i = 0; i < total; i++) {
      const angle = i * angleStep - Math.PI / 2;
      const x = centerX + Math.cos(angle) * r;
      const y = centerY + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Radial Spokes
  for (let i = 0; i < total; i++) {
    const angle = i * angleStep - Math.PI / 2;
    const x = centerX + Math.cos(angle) * radius;
    const y = centerY + Math.sin(angle) * radius;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(x, y);
    ctx.strokeStyle = '#cbd5e1';
    ctx.stroke();

    // Labels
    const labelX = centerX + Math.cos(angle) * (radius + 22);
    const labelY = centerY + Math.sin(angle) * (radius + 22);
    ctx.font = 'bold 11px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = '#475569';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(skills[i].name, labelX, labelY);
  }

  // Data Polygon
  ctx.beginPath();
  for (let i = 0; i < total; i++) {
    const angle = i * angleStep - Math.PI / 2;
    const r = radius * skills[i].val;
    const x = centerX + Math.cos(angle) * r;
    const y = centerY + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(2, 132, 199, 0.25)';
  ctx.fill();
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Data Nodes
  for (let i = 0; i < total; i++) {
    const angle = i * angleStep - Math.PI / 2;
    const r = radius * skills[i].val;
    const x = centerX + Math.cos(angle) * r;
    const y = centerY + Math.sin(angle) * r;
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

// ==========================================================================
// VISUALIZATION: RESEARCHER LATENCY DISTRIBUTION (Canvas 2D)
// ==========================================================================
function drawLatencyDistribution() {
  const canvas = document.getElementById('latencyChartCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;

  ctx.clearRect(0, 0, width, height);

  // Axes
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(50, height - 30);
  ctx.lineTo(width - 20, height - 30);
  ctx.moveTo(50, 20);
  ctx.lineTo(50, height - 30);
  ctx.stroke();

  // Synthetic Skewed Normal Curve (Response Time distribution)
  ctx.beginPath();
  const points = [
    { x: 50, y: height - 30 },
    { x: 90, y: height - 60 },
    { x: 140, y: height - 160 },
    { x: 180, y: height - 210 }, // Mode around 5-6s
    { x: 230, y: height - 170 },
    { x: 290, y: height - 110 },
    { x: 370, y: height - 70 },
    { x: 450, y: height - 45 },
    { x: 550, y: height - 32 },
    { x: width - 20, y: height - 30 }
  ];

  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Fill gradient
  ctx.lineTo(width - 20, height - 30);
  ctx.lineTo(50, height - 30);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
  ctx.fill();

  // Median & Mean lines
  // Median = 180px
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = '#10b981';
  ctx.beginPath();
  ctx.moveTo(180, 40);
  ctx.lineTo(180, height - 30);
  ctx.stroke();

  // Mean = 210px
  ctx.strokeStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(210, 40);
  ctx.lineTo(210, height - 30);
  ctx.stroke();
  ctx.setLineDash([]);

  // Labels
  ctx.font = '10px JetBrains Mono';
  ctx.fillStyle = '#10b981';
  ctx.fillText('Median: 6.1s', 140, 35);
  ctx.fillStyle = '#f59e0b';
  ctx.fillText('Mean: 7.2s', 215, 35);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('Response Time (Seconds) →', width / 2 - 60, height - 10);
}

// Researcher Export Trigger
function setupResearcherControls() {
  const exportBtn = document.getElementById('btn-export-csv');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const csvContent = "data:text/csv;charset=utf-8," 
        + "session_id,student_id,game_slug,difficulty_tier,attempt_number,is_correct,response_time_ms,active_time_ms,hints_used,adaptive_action\n"
        + "ses_001,stu_demo_01,pattern-detective,3,1,true,6200,5800,0,maintain_tier\n"
        + "ses_002,stu_demo_02,equation-solver,2,2,true,11400,9200,1,scaffold_practice\n"
        + "ses_003,stu_demo_03,robot-maze,4,1,true,8400,8100,0,escalate_tier\n"
        + "ses_004,stu_demo_04,circuit-builder,1,1,true,4500,4100,0,maintain_tier\n";
      
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "bhan_mindmatrix_synthetic_research_export.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  }
}
