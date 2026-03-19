/* ── Bootcamp Data ────────────────────────────────────────────── */
const BOOTCAMP = [
  { day: 1, title: "Day 1", congrats: "Great start — you're on your way! 🚀" },
  { day: 2, title: "Day 2", congrats: "Day 2 done — you're building momentum! 🎨" },
  { day: 3, title: "Day 3", congrats: "Halfway through — keep it up! 💻" },
  { day: 4, title: "Day 4", congrats: "Almost there — incredible work! ✨" },
  { day: 5, title: "Day 5", congrats: "🎊 YOU DID IT! Five days, one website. Share it!" }
];

const STORAGE_KEY = 'ai-bootcamp-v3';

/* ── State ────────────────────────────────────────────────────── */
const DEFAULT_STATE = {
  completed:     {},
  customTasks:   {},
  hiddenTasks:   {},
  congratsShown: { "0": true, "1": true },
  dayComplete:   { "0": true, "1": true }
};

let state = { ...DEFAULT_STATE };

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      state = { ...DEFAULT_STATE, ...parsed };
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

/* ── URL ──────────────────────────────────────────────────────── */
const dayParam = parseInt(new URLSearchParams(location.search).get('day') || '1');
const dayIdx   = Math.max(0, Math.min(4, dayParam - 1));
const dayData  = BOOTCAMP[dayIdx];

/* ── Task Helpers ─────────────────────────────────────────────── */
function getCustomTasks() {
  return state.customTasks[String(dayIdx)] || [];
}

function getAllTasks() {
  return getCustomTasks();
}

function isTaskDone(taskId) {
  return !!state.completed[taskId];
}

function isDayComplete() {
  if (state.dayComplete[String(dayIdx)]) return true;
  const tasks = getAllTasks();
  return tasks.length > 0 && tasks.every(t => isTaskDone(t.id));
}

/* ── Sound ────────────────────────────────────────────────────── */
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function playNote(ctx, freq, startTime, duration, vol = 0.28) {
  const osc  = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(vol, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

function playTaskComplete() {
  try {
    const ctx = getAudioCtx(), now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, i) => playNote(ctx, f, now + i * 0.10, 0.18));
  } catch { }
}

function playDayComplete() {
  try {
    const ctx = getAudioCtx(), now = ctx.currentTime;
    [
      { f: 523.25, t: 0.00, d: 0.20 },
      { f: 659.25, t: 0.11, d: 0.20 },
      { f: 783.99, t: 0.22, d: 0.20 },
      { f: 1046.5, t: 0.33, d: 0.55 },
      { f: 783.99, t: 0.33, d: 0.55 },
      { f: 659.25, t: 0.33, d: 0.55 },
      { f: 523.25, t: 0.33, d: 0.55 },
    ].forEach(({ f, t, d }) => playNote(ctx, f, now + t, d, 0.22));
  } catch { }
}

/* ── Task Actions ─────────────────────────────────────────────── */
function toggleTask(taskId) {
  const wasComplete = isDayComplete();
  state.completed[taskId] = !state.completed[taskId];
  const nowChecked = state.completed[taskId];
  saveState();
  render();
  if (nowChecked) {
    if (isDayComplete() && !wasComplete) {
      playDayComplete();
      showToast();
    } else {
      playTaskComplete();
    }
  }
}

function addCustomTask(text) {
  text = text.trim();
  if (!text) return false;
  const key = String(dayIdx);
  if (!state.customTasks[key]) state.customTasks[key] = [];
  state.customTasks[key].push({ id: `custom-${dayIdx}-${Date.now()}`, text });
  saveState();
  render();
  return true;
}

function deleteTask(taskId) {
  const key = String(dayIdx);
  state.customTasks[key] = (state.customTasks[key] || []).filter(t => t.id !== taskId);
  delete state.completed[taskId];
  saveState();
  render();
}

function clearAllTasks() {
  const tasks = getAllTasks();
  if (tasks.length === 0) return;
  const key = String(dayIdx);
  tasks.forEach(t => { delete state.completed[t.id]; });
  state.customTasks[key] = [];
  state.dayComplete[key] = false;
  state.congratsShown[key] = false;
  saveState();
  render();
}

function markAllDone() {
  const complete = isDayComplete();
  const tasks    = getAllTasks();
  if (complete) {
    state.dayComplete[String(dayIdx)] = false;
    tasks.forEach(t => { state.completed[t.id] = false; });
    state.congratsShown[String(dayIdx)] = false;
  } else {
    state.dayComplete[String(dayIdx)] = true;
    tasks.forEach(t => { state.completed[t.id] = true; });
    playDayComplete();
    if (!state.congratsShown[String(dayIdx)]) {
      state.congratsShown[String(dayIdx)] = true;
      showToast();
    }
  }
  saveState();
  render();
}

/* ── Render ───────────────────────────────────────────────────── */
function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function render() {
  const tasks    = getAllTasks();
  const done     = tasks.filter(t => isTaskDone(t.id)).length;
  const total    = tasks.length;
  const complete = isDayComplete();
  const pct      = total ? Math.round((done / total) * 100) : (complete ? 100 : 0);

  // Header badge
  document.getElementById('dayNumHero').textContent = complete ? '✓' : dayData.day;
  document.getElementById('dayNumHero').className = `day-num-hero day-num-color-${dayIdx + 1}${complete ? ' is-complete' : ''}`;
  document.getElementById('dayHeaderPct').textContent = pct + '%';

  // Progress card
  document.getElementById('dayPct').textContent = pct + '%';
  document.getElementById('dayBar').style.width  = pct + '%';
  document.getElementById('dayCount').textContent = `${done} / ${total} tasks`;
  document.getElementById('markAllBtn').textContent = complete ? 'Unmark all' : 'Mark all done';

  // Congrats
  const banner = document.getElementById('congratsBanner');
  banner.style.display = complete ? 'flex' : 'none';

  // Task list
  const ul = document.getElementById('taskList');
  ul.innerHTML = '';

  if (tasks.length === 0) {
    ul.innerHTML = `<li class="task-empty-hint">🐚 No tasks yet — add yours below!</li>`;
    return;
  }

  tasks.forEach(task => {
    const checked = isTaskDone(task.id);
    const li = document.createElement('li');
    li.className = 'task-item' + (checked ? ' done' : '');
    li.dataset.taskId = task.id;
    li.setAttribute('role', 'checkbox');
    li.setAttribute('aria-checked', checked);
    li.setAttribute('tabindex', '0');
    li.innerHTML = `
      <div class="task-check" aria-hidden="true">
        <span class="task-check-mark">✓</span>
      </div>
      <span class="task-text">${escapeHtml(task.text)}</span>
      <button class="task-del" aria-label="Delete task" title="Delete">✕</button>
    `;

    const del = li.querySelector('.task-del');
    li.addEventListener('click', e => {
      if (e.target === del || del.contains(e.target)) return;
      toggleTask(task.id);
    });
    li.addEventListener('keydown', e => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggleTask(task.id); }
    });
    del.addEventListener('click', e => {
      e.stopPropagation();
      li.classList.add('removing');
      setTimeout(() => deleteTask(task.id), 200);
    });
    ul.appendChild(li);
  });
}

/* ── Toast ────────────────────────────────────────────────────── */
let toastTimer = null;
const TOAST_MSGS = [
  'Keep the momentum going — Day 2 awaits!',
  'Your skills are leveling up fast!',
  'Real code, real website — you\'re doing it!',
  'Almost there! Your site looks incredible!',
  'Share your site with the world — you earned it!',
];

function showToast() {
  document.getElementById('toastIcon').textContent  = ['🚀','🎨','💻','✨','🎊'][dayIdx] || '🐚';
  document.getElementById('toastTitle').textContent = `Day ${dayData.day} Complete!`;
  document.getElementById('toastMsg').textContent   = TOAST_MSGS[dayIdx] || 'Amazing work!';
  const toast = document.getElementById('toast');
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 5000);
}

/* ── Init ─────────────────────────────────────────────────────── */
function init() {
  loadState();

  document.title = `AI Bootcamp — ${dayData.title}`;
  document.getElementById('dayBadge').textContent   = `Day ${dayData.day}`;
  document.getElementById('dayTitle').textContent   = dayData.title;
  document.getElementById('dayHeroSub').textContent = 'Your tasks for today';
  document.getElementById('congratsTitle').textContent = `Day ${dayData.day} Complete!`;
  document.getElementById('congratsMsg').textContent   = dayData.congrats;

  const numColors = ['day-num-color-1','day-num-color-2','day-num-color-3','day-num-color-4','day-num-color-5'];
  document.getElementById('dayNumHero').className = `day-num-hero ${numColors[dayIdx]}`;

  render();

  document.getElementById('markAllBtn').addEventListener('click', markAllDone);
  document.getElementById('clearAllBtn').addEventListener('click', clearAllTasks);

  const input  = document.getElementById('addInput');
  const addBtn = document.getElementById('addBtn');

  function handleAdd() {
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    if (addCustomTask(text)) { input.value = ''; input.focus(); }
  }

  addBtn.addEventListener('click', handleAdd);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); handleAdd(); }
  });
}

init();
