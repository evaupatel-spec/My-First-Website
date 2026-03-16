// ===== DAYS =====
const DAYS = [
  { key: 'monday',    label: 'Monday',    short: 'Mon' },
  { key: 'tuesday',  label: 'Tuesday',   short: 'Tue' },
  { key: 'wednesday',label: 'Wednesday', short: 'Wed' },
  { key: 'thursday', label: 'Thursday',  short: 'Thu' },
  { key: 'friday',   label: 'Friday',    short: 'Fri' },
  { key: 'saturday', label: 'Saturday',  short: 'Sat' },
  { key: 'sunday',   label: 'Sunday',    short: 'Sun' },
];

const STORAGE_KEY = 'weekly-tasks-v2';

// ===== STATE =====
let allTasks = loadAllTasks();
let currentDay = null;
let filter = 'all';
let priority = 'low';

// ===== STORAGE =====
function loadAllTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : {};
    DAYS.forEach(d => { if (!data[d.key]) data[d.key] = []; });
    return data;
  } catch {
    const data = {};
    DAYS.forEach(d => { data[d.key] = []; });
    return data;
  }
}

function saveAllTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(allTasks));
}

// ===== DATE HELPERS =====
function getWeekDates() {
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  return DAYS.map((d, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    return date;
  });
}

function getTodayKey() {
  const map = { 0:'sunday',1:'monday',2:'tuesday',3:'wednesday',4:'thursday',5:'friday',6:'saturday' };
  return map[new Date().getDay()];
}

function fmtDate(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function fmtFull(date) {
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

// ===== WEEKLY VIEW =====
function renderWeekly() {
  const dates = getWeekDates();
  const todayKey = getTodayKey();

  // Week range subtitle
  document.getElementById('weekRange').textContent =
    `${fmtDate(dates[0])} – ${fmtDate(dates[6])}`;

  // Week-wide progress ring
  const allItems = Object.values(allTasks).flat();
  const weekTotal = allItems.length;
  const weekDone  = allItems.filter(t => t.completed).length;
  const weekPct   = weekTotal === 0 ? 0 : Math.round((weekDone / weekTotal) * 100);
  setRing('weekRingFill', 'weekRingPct', weekPct);

  // Day cards
  const grid = document.getElementById('dayGrid');
  grid.innerHTML = '';

  DAYS.forEach((day, i) => {
    const tasks   = allTasks[day.key];
    const total   = tasks.length;
    const done    = tasks.filter(t => t.completed).length;
    const pct     = total === 0 ? 0 : Math.round((done / total) * 100);
    const isToday = day.key === todayKey;

    const card = document.createElement('div');
    card.className = `day-card${isToday ? ' today' : ''}`;
    card.innerHTML = `
      <div class="day-card-header">
        <div>
          <span class="day-card-name">${day.label}</span>
          ${isToday ? '<span class="today-badge">Today</span>' : ''}
        </div>
        <span class="day-card-date">${fmtDate(dates[i])}</span>
      </div>
      <div class="day-card-ring-row">
        <div class="mini-ring-wrap">
          <svg class="mini-ring" viewBox="0 0 44 44">
            <circle class="mini-ring-bg"   cx="22" cy="22" r="17"/>
            <circle class="mini-ring-fill" cx="22" cy="22" r="17"
              style="stroke-dasharray:106.8; stroke-dashoffset:${106.8 - (pct/100)*106.8}"/>
          </svg>
          <span class="mini-ring-pct">${pct}%</span>
        </div>
        <div class="day-card-stats">
          <span class="day-stat">${done}/${total} done</span>
          ${total === 0 ? '<span class="day-empty-hint">No tasks yet</span>' : ''}
        </div>
      </div>
    `;
    card.addEventListener('click', () => openDay(day.key, dates[i]));
    grid.appendChild(card);
  });
}

// ===== NAVIGATION =====
function openDay(dayKey, date) {
  currentDay = dayKey;
  filter = 'all';
  priority = 'low';

  // Reset priority buttons
  document.querySelectorAll('.pri-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('.pri-btn[data-priority="low"]').classList.add('active');

  // Reset filter buttons
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('.filter-btn[data-filter="all"]').classList.add('active');

  // Set header
  const dayMeta = DAYS.find(d => d.key === dayKey);
  document.getElementById('dayTitle').textContent = dayMeta.label + ' ☀️';
  document.getElementById('dayDate').textContent  = fmtFull(date);

  // Clear input
  document.getElementById('taskInput').value = '';

  // Show daily view
  document.getElementById('weeklyView').classList.add('hidden');
  document.getElementById('dailyView').classList.remove('hidden');

  renderDaily();
}

function goBack() {
  currentDay = null;
  document.getElementById('dailyView').classList.add('hidden');
  document.getElementById('weeklyView').classList.remove('hidden');
  renderWeekly();
}

// ===== DAILY VIEW =====
function renderDaily() {
  if (!currentDay) return;
  updateDailyStats();
  updateDailyRing();
  renderTaskList();
}

function updateDailyStats() {
  const tasks = allTasks[currentDay];
  const total = tasks.length;
  const done  = tasks.filter(t => t.completed).length;
  document.getElementById('statTotal').textContent = total;
  document.getElementById('statDone').textContent  = done;
  document.getElementById('statLeft').textContent  = total - done;
}

function updateDailyRing() {
  const tasks = allTasks[currentDay];
  const total = tasks.length;
  const done  = tasks.filter(t => t.completed).length;
  const pct   = total === 0 ? 0 : Math.round((done / total) * 100);
  setRing('dayRingFill', 'dayRingPct', pct);
}

function setRing(fillId, pctId, pct) {
  const circumference = 251.3;
  const offset = circumference - (pct / 100) * circumference;
  document.getElementById(fillId).style.strokeDashoffset = offset;
  document.getElementById(pctId).textContent = pct + '%';
}

function renderTaskList() {
  const list  = document.getElementById('taskList');
  const empty = document.getElementById('emptyState');
  const tasks = allTasks[currentDay];

  const filtered = tasks.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'done')   return t.completed;
    return true;
  });

  list.innerHTML = '';

  if (filtered.length === 0) {
    empty.classList.add('show');
    return;
  }
  empty.classList.remove('show');

  const badgeLabel = { low: '🟢 Low', medium: '🟡 Med', high: '🔴 High' };
  const badgeClass = { low: 'badge-low', medium: 'badge-med', high: 'badge-high' };

  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = `task-item pri-${task.priority}${task.completed ? ' completed' : ''}`;
    li.dataset.id = task.id;
    li.innerHTML = `
      <button class="task-check" aria-label="Toggle">${task.completed ? '✓' : ''}</button>
      <span class="task-text">${escapeHtml(task.text)}</span>
      <span class="task-badge ${badgeClass[task.priority]}">${badgeLabel[task.priority]}</span>
      <button class="task-del" aria-label="Delete">🗑️</button>
    `;
    li.querySelector('.task-check').addEventListener('click', () => toggleTask(task.id));
    li.querySelector('.task-del').addEventListener('click',   () => deleteTask(task.id));
    list.appendChild(li);
  });
}

// ===== TASK ACTIONS =====
function addTask() {
  const input = document.getElementById('taskInput');
  const text  = input.value.trim();
  if (!text) {
    input.focus();
    input.style.borderColor = '#C47A7A';
    setTimeout(() => input.style.borderColor = '', 800);
    return;
  }
  allTasks[currentDay].unshift({
    id: Date.now().toString(),
    text,
    priority,
    completed: false,
    createdAt: Date.now(),
  });
  input.value = '';
  input.focus();
  saveAllTasks();
  renderDaily();
}

function toggleTask(id) {
  const tasks = allTasks[currentDay];
  const task  = tasks.find(t => t.id === id);
  if (task) task.completed = !task.completed;
  saveAllTasks();
  renderDaily();
}

function deleteTask(id) {
  const el = document.querySelector(`[data-id="${id}"]`);
  if (el) {
    el.style.transform = 'translateX(60px)';
    el.style.opacity   = '0';
    setTimeout(() => {
      allTasks[currentDay] = allTasks[currentDay].filter(t => t.id !== id);
      saveAllTasks();
      renderDaily();
    }, 200);
  }
}

function clearCompleted() {
  allTasks[currentDay] = allTasks[currentDay].filter(t => !t.completed);
  saveAllTasks();
  renderDaily();
}

// ===== UTILS =====
function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ===== BIND EVENTS =====
function bindEvents() {
  document.getElementById('backBtn').addEventListener('click', goBack);
  document.getElementById('addBtn').addEventListener('click', addTask);
  document.getElementById('taskInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') addTask();
  });
  document.querySelectorAll('.pri-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pri-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      priority = btn.dataset.priority;
    });
  });
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filter = btn.dataset.filter;
      renderDaily();
    });
  });
  document.getElementById('clearBtn').addEventListener('click', clearCompleted);
}

// ===== INIT =====
bindEvents();
renderWeekly();
