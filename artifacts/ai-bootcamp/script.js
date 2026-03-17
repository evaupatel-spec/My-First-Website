/* ── Bootcamp Curriculum ──────────────────────────────────────── */
const BOOTCAMP = [
  {
    day: 1,
    title: "Day 1",
    congrats: "Day 1 complete — great start! 🚀",
    tasks: []
  },
  {
    day: 2,
    title: "Day 2",
    congrats: "Day 2 done — you're building momentum! 🎨",
    tasks: []
  },
  {
    day: 3,
    title: "Day 3",
    congrats: "Halfway through — keep it up! 💻",
    tasks: []
  },
  {
    day: 4,
    title: "Day 4",
    congrats: "Almost there — incredible work! ✨",
    tasks: []
  },
  {
    day: 5,
    title: "Day 5",
    congrats: "🎊 YOU DID IT! Five days, one website. Share it with the world!",
    tasks: []
  }
];

const STORAGE_KEY = 'ai-bootcamp-v3';

/* ── State ────────────────────────────────────────────────────── */
const DEFAULT_STATE = {
  completed:     {},
  customTasks:   {},
  hiddenTasks:   {},
  congratsShown: { "0": true, "1": true },
  dayComplete:   { "0": true, "1": true }   // Days 1 & 2 start completed
};

let state = { ...DEFAULT_STATE };

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      state = { ...DEFAULT_STATE, ...parsed };
      // Only apply the day-complete defaults if the user hasn't touched dayComplete yet
      if (!parsed.dayComplete) {
        state.dayComplete   = { "0": true, "1": true };
        state.congratsShown = { "0": true, "1": true };
      }
    }
  } catch { state = { ...DEFAULT_STATE }; }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/* ── Task Helpers ─────────────────────────────────────────────── */
function getBuiltinTasks(dayIdx) {
  return BOOTCAMP[dayIdx].tasks.filter(t => !state.hiddenTasks[t.id]);
}

function getCustomTasks(dayIdx) {
  return (state.customTasks[String(dayIdx)] || []);
}

function getAllTasks(dayIdx) {
  return [...getBuiltinTasks(dayIdx), ...getCustomTasks(dayIdx)];
}

function isTaskDone(taskId) {
  return !!state.completed[taskId];
}

function isDayComplete(dayIdx) {
  if (state.dayComplete[String(dayIdx)]) return true;
  const tasks = getAllTasks(dayIdx);
  return tasks.length > 0 && tasks.every(t => isTaskDone(t.id));
}

/* ── Sound ────────────────────────────────────────────────────── */
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function playNote(ctx, freq, startTime, duration, vol = 0.28, type = 'sine') {
  const osc  = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(vol, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

function playTaskComplete() {
  try {
    const ctx   = getAudioCtx();
    const now   = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];   // C5 – E5 – G5
    notes.forEach((freq, i) => playNote(ctx, freq, now + i * 0.10, 0.18));
  } catch { }
}

function playDayComplete() {
  try {
    const ctx   = getAudioCtx();
    const now   = ctx.currentTime;
    // Rising arpeggio then held chord: C5 E5 G5 C6
    const melody = [
      { f: 523.25, t: 0.00, d: 0.20 },
      { f: 659.25, t: 0.11, d: 0.20 },
      { f: 783.99, t: 0.22, d: 0.20 },
      { f: 1046.5, t: 0.33, d: 0.55 },
      { f: 783.99, t: 0.33, d: 0.55 },
      { f: 659.25, t: 0.33, d: 0.55 },
      { f: 523.25, t: 0.33, d: 0.55 },
    ];
    melody.forEach(({ f, t, d }) => playNote(ctx, f, now + t, d, 0.22));
  } catch { }
}

/* ── Task Actions ─────────────────────────────────────────────── */
function toggleTask(taskId, dayIdx) {
  const wasComplete = isDayComplete(dayIdx);
  state.completed[taskId] = !state.completed[taskId];
  const isNowChecked = state.completed[taskId];
  saveState();
  updateDayCard(dayIdx);
  updateOverall();
  if (isNowChecked) {
    const nowComplete = isDayComplete(dayIdx);
    if (nowComplete && !wasComplete) {
      playDayComplete();
    } else {
      playTaskComplete();
    }
  }
  checkCongrats(dayIdx);
}

function addCustomTask(dayIdx, text) {
  text = text.trim();
  if (!text) return false;
  const key = String(dayIdx);
  if (!state.customTasks[key]) state.customTasks[key] = [];
  const id = `custom-${dayIdx}-${Date.now()}`;
  state.customTasks[key].push({ id, text });
  saveState();
  rebuildTaskList(dayIdx);
  updateDayStats(dayIdx);
  updateOverall();
  return true;
}

function markAllDone(dayIdx) {
  const currentlyComplete = isDayComplete(dayIdx);
  const tasks = getAllTasks(dayIdx);

  if (currentlyComplete) {
    state.dayComplete[String(dayIdx)] = false;
    tasks.forEach(t => { state.completed[t.id] = false; });
    state.congratsShown[String(dayIdx)] = false;
  } else {
    state.dayComplete[String(dayIdx)] = true;
    tasks.forEach(t => { state.completed[t.id] = true; });
    playDayComplete();
    if (!state.congratsShown[String(dayIdx)]) {
      state.congratsShown[String(dayIdx)] = true;
      showToast(dayIdx);
    }
  }
  saveState();
  updateDayCard(dayIdx);
  updateOverall();
}

function deleteTask(taskId, dayIdx) {
  const isCustom = taskId.startsWith('custom-');
  if (isCustom) {
    const key = String(dayIdx);
    state.customTasks[key] = (state.customTasks[key] || []).filter(t => t.id !== taskId);
  } else {
    state.hiddenTasks[taskId] = true;
  }
  delete state.completed[taskId];
  saveState();
  rebuildTaskList(dayIdx);
  updateDayStats(dayIdx);
  updateOverall();
}

/* ── Overall Progress ─────────────────────────────────────────── */
function updateOverall() {
  const totalDays    = BOOTCAMP.length;
  const doneDays     = BOOTCAMP.filter((_, i) => isDayComplete(i)).length;

  let totalTasks = 0, doneTasks = 0;
  BOOTCAMP.forEach((_, idx) => {
    const tasks = getAllTasks(idx);
    totalTasks += tasks.length;
    doneTasks  += tasks.filter(t => isTaskDone(t.id)).length;
  });

  // Use days as the unit for the progress bar
  const pct = Math.round((doneDays / totalDays) * 100);
  document.getElementById('overallPct').textContent = pct + '%';
  document.getElementById('overallBar').style.width = pct + '%';

  let sub;
  if (doneDays === totalDays) {
    sub = `🎊 All 5 days complete — you built your website!`;
  } else {
    sub = `${doneDays} of ${totalDays} days complete — ${totalDays - doneDays} to go!`;
    if (totalTasks > 0) sub += ` (${doneTasks}/${totalTasks} tasks)`;
  }
  document.getElementById('overallSub').textContent = sub;
}

/* ── Congrats ─────────────────────────────────────────────────── */
function checkCongrats(dayIdx) {
  if (isDayComplete(dayIdx) && !state.congratsShown[dayIdx]) {
    state.congratsShown[dayIdx] = true;
    saveState();
    showToast(dayIdx);
  }
  const card = document.getElementById(`day-card-${dayIdx}`);
  if (card) card.classList.toggle('is-complete', isDayComplete(dayIdx));
}

/* ── Day Stats Update (bars, %, count) ───────────────────────── */
function updateDayStats(dayIdx) {
  const card = document.getElementById(`day-card-${dayIdx}`);
  if (!card) return;

  const tasks = getAllTasks(dayIdx);
  const done  = tasks.filter(t => isTaskDone(t.id)).length;
  const total = tasks.length;
  const pct   = total ? Math.round((done / total) * 100) : 0;
  const complete = isDayComplete(dayIdx);

  card.classList.toggle('is-complete', complete);

  card.querySelector('.day-pct').textContent = pct + '%';
  card.querySelector('.mini-bar-fill').style.width = pct + '%';
  card.querySelector('.day-bar-fill').style.width = pct + '%';
  card.querySelector('.day-progress-count').textContent = `${done} / ${total}`;
  const markBtn = card.querySelector('.mark-all-btn');
  if (markBtn) markBtn.textContent = complete ? 'Unmark all' : 'Mark all done';

  const numEl = card.querySelector('.day-num');
  const dayData = BOOTCAMP[dayIdx];
  numEl.textContent = complete ? '✓' : dayData.day;
}

/* ── Task List Re-render ──────────────────────────────────────── */
function createTaskItemEl(task, dayIdx) {
  const checked = isTaskDone(task.id);
  const isCustom = task.id.startsWith('custom-');

  const li = document.createElement('li');
  li.className = 'task-item' + (checked ? ' done' : '');
  li.dataset.taskId = task.id;
  li.setAttribute('role', 'checkbox');
  li.setAttribute('aria-checked', checked);

  li.innerHTML = `
    <div class="task-check" aria-hidden="true">
      <span class="task-check-mark">✓</span>
    </div>
    ${task.emoji ? `<span class="task-emoji">${task.emoji}</span>` : ''}
    <span class="task-text">${escapeHtml(task.text)}</span>
    <button class="task-del" aria-label="Delete task" title="Delete task">✕</button>
  `;

  const check = li.querySelector('.task-check');
  const text  = li.querySelector('.task-text');
  const del   = li.querySelector('.task-del');

  function handleToggle(e) {
    if (e.target === del || del.contains(e.target)) return;
    toggleTask(task.id, dayIdx);
  }

  li.addEventListener('click', handleToggle);
  li.addEventListener('keydown', e => {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); handleToggle(e); }
  });
  li.setAttribute('tabindex', '0');

  del.addEventListener('click', e => {
    e.stopPropagation();
    li.classList.add('removing');
    setTimeout(() => deleteTask(task.id, dayIdx), 220);
  });

  return li;
}

function rebuildTaskList(dayIdx, cardEl) {
  const card = cardEl || document.getElementById(`day-card-${dayIdx}`);
  if (!card) return;

  const ul = card.querySelector('.task-list');
  ul.innerHTML = '';

  const tasks = getAllTasks(dayIdx);

  if (tasks.length === 0) {
    ul.innerHTML = `<li class="task-empty-hint">🐚 No tasks yet — add yours below!</li>`;
    return;
  }

  tasks.forEach(task => {
    ul.appendChild(createTaskItemEl(task, dayIdx));
  });
}

/* ── Full Day Card Update ─────────────────────────────────────── */
function updateDayCard(dayIdx) {
  updateDayStats(dayIdx);
  rebuildTaskList(dayIdx);
}

/* ── Day Card Creation ────────────────────────────────────────── */
function createDayCard(dayData, dayIdx) {
  const tasks   = getAllTasks(dayIdx);
  const done    = tasks.filter(t => isTaskDone(t.id)).length;
  const total   = tasks.length;
  const pct     = total ? Math.round((done / total) * 100) : 0;
  const complete = isDayComplete(dayIdx);

  const numColors = ['day-num-1','day-num-2','day-num-3','day-num-4','day-num-5'];

  const card = document.createElement('div');
  card.className = 'day-card' + (complete ? ' is-complete' : '');
  card.id = `day-card-${dayIdx}`;

  card.innerHTML = `
    <div class="day-header" id="day-header-${dayIdx}" aria-expanded="false" role="button" tabindex="0">
      <div class="day-num ${numColors[dayIdx]}">${complete ? '✓' : dayData.day}</div>
      <div class="day-header-text">
        <div class="day-label">Day ${dayData.day}</div>
        <div class="day-title">${dayData.title}</div>
      </div>
      <div class="day-meta">
        <span class="day-pct">${pct}%</span>
        <div class="mini-bar-track">
          <div class="mini-bar-fill" style="width:${pct}%"></div>
        </div>
      </div>
      <span class="day-chevron">▼</span>
    </div>

    <div class="day-body" id="day-body-${dayIdx}">
      <div class="day-body-inner">
        <div class="day-content">
          <div class="day-progress-row">
            <span class="day-progress-label">Progress</span>
            <div class="day-bar-track">
              <div class="day-bar-fill" style="width:${pct}%"></div>
            </div>
            <span class="day-progress-count">${done} / ${total}</span>
            <button class="mark-all-btn" data-day="${dayIdx}">${complete ? 'Unmark all' : 'Mark all done'}</button>
          </div>

          <ul class="task-list"></ul>

          <div class="add-task-row">
            <input
              class="add-task-input"
              type="text"
              placeholder="Add your own task…"
              aria-label="Add a custom task"
              maxlength="200"
            />
            <button class="add-task-btn" aria-label="Add task">+ Add</button>
          </div>

          <div class="congrats-banner">
            <span class="congrats-icon">🎊</span>
            <div class="congrats-text">
              <strong>Day ${dayData.day} Complete!</strong>
              <span>${dayData.congrats}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const header = card.querySelector(`#day-header-${dayIdx}`);

  function toggle() {
    const isOpen = card.classList.toggle('is-open');
    header.setAttribute('aria-expanded', isOpen);
  }

  header.addEventListener('click', toggle);
  header.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
  });

  const markBtn = card.querySelector('.mark-all-btn');
  markBtn.addEventListener('click', e => { e.stopPropagation(); markAllDone(dayIdx); });

  const input  = card.querySelector('.add-task-input');
  const addBtn = card.querySelector('.add-task-btn');

  function handleAdd() {
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    const ok = addCustomTask(dayIdx, text);
    if (ok) {
      input.value = '';
      input.focus();
    }
  }

  addBtn.addEventListener('click', e => { e.stopPropagation(); handleAdd(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); handleAdd(); }
    e.stopPropagation();
  });
  input.addEventListener('click', e => e.stopPropagation());

  rebuildTaskList(dayIdx, card);

  return card;
}

/* ── Toast ────────────────────────────────────────────────────── */
let toastTimer = null;

function showToast(dayIdx) {
  const day  = BOOTCAMP[dayIdx];
  const icons = ['🚀','🎨','💻','✨','🎊'];
  const msgs  = [
    'Keep the momentum going — Day 2 awaits!',
    "Your design skills are leveling up fast!",
    "Real code, real website — you're doing it!",
    'Almost there! Your site looks incredible!',
    'Share your site with the world — you earned it!',
  ];

  document.getElementById('toastIcon').textContent  = icons[dayIdx] || '🎉';
  document.getElementById('toastTitle').textContent = `Day ${day.day} Complete!`;
  document.getElementById('toastMsg').textContent   = msgs[dayIdx]  || 'Amazing work!';

  const toast = document.getElementById('toast');
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 5000);
}

/* ── Utility ──────────────────────────────────────────────────── */
function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ── Init ─────────────────────────────────────────────────────── */
function init() {
  loadState();

  const list = document.getElementById('daysList');
  BOOTCAMP.forEach((day, idx) => list.appendChild(createDayCard(day, idx)));

  updateOverall();

  const today  = new Date().getDay();
  const dayMap = { 1:0, 2:1, 3:2, 4:3, 5:4 };
  const autoOpen = dayMap[today] ?? 0;
  const target = document.getElementById(`day-card-${autoOpen}`);
  if (target) {
    target.classList.add('is-open');
    target.querySelector(`#day-header-${autoOpen}`).setAttribute('aria-expanded', 'true');
  }
}

init();
