// ===== STATE =====
let tasks = [];
let filter = 'all';
let priority = 'low';

const STORAGE_KEY = 'summer-tasks-v1';

// ===== INIT =====
function init() {
  loadTasks();
  setDate();
  bindEvents();
  render();
}

function setDate() {
  const el = document.getElementById('dateDisplay');
  const now = new Date();
  el.textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

// ===== STORAGE =====
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
  } catch {
    tasks = [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// ===== EVENTS =====
function bindEvents() {
  // Add button
  document.getElementById('addBtn').addEventListener('click', addTask);

  // Enter key on input
  document.getElementById('taskInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') addTask();
  });

  // Priority buttons
  document.querySelectorAll('.pri-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pri-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      priority = btn.dataset.priority;
    });
  });

  // Filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filter = btn.dataset.filter;
      render();
    });
  });

  // Clear completed
  document.getElementById('clearBtn').addEventListener('click', () => {
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    render();
  });
}

// ===== ACTIONS =====
function addTask() {
  const input = document.getElementById('taskInput');
  const text = input.value.trim();
  if (!text) {
    input.focus();
    input.style.borderColor = '#ef4444';
    setTimeout(() => input.style.borderColor = '', 800);
    return;
  }
  tasks.unshift({
    id: Date.now().toString(),
    text,
    priority,
    completed: false,
    createdAt: Date.now(),
  });
  input.value = '';
  input.focus();
  saveTasks();
  render();
}

function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  saveTasks();
  render();
}

function deleteTask(id) {
  const el = document.querySelector(`[data-id="${id}"]`);
  if (el) {
    el.style.transform = 'translateX(60px)';
    el.style.opacity = '0';
    setTimeout(() => {
      tasks = tasks.filter(t => t.id !== id);
      saveTasks();
      render();
    }, 200);
  }
}

// ===== RENDER =====
function render() {
  updateStats();
  updateRing();
  renderList();
}

function updateStats() {
  const total     = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const remaining = total - completed;
  document.getElementById('statTotal').textContent = total;
  document.getElementById('statDone').textContent  = completed;
  document.getElementById('statLeft').textContent  = remaining;
}

function updateRing() {
  const total     = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pct       = total === 0 ? 0 : Math.round((completed / total) * 100);
  const circumference = 2 * Math.PI * 40; // r=40
  const offset    = circumference - (pct / 100) * circumference;

  document.getElementById('ringFill').style.strokeDashoffset = offset;
  document.getElementById('ringPct').textContent = pct + '%';
}

function renderList() {
  const list  = document.getElementById('taskList');
  const empty = document.getElementById('emptyState');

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

  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = `task-item pri-${task.priority}${task.completed ? ' completed' : ''}`;
    li.dataset.id = task.id;

    const badgeLabels = { low: '🟢 Low', medium: '🟡 Med', high: '🔴 High' };
    const badgeClass  = { low: 'badge-low', medium: 'badge-med', high: 'badge-high' };

    li.innerHTML = `
      <button class="task-check" title="Toggle done" aria-label="Toggle task">${task.completed ? '✓' : ''}</button>
      <span class="task-text">${escapeHtml(task.text)}</span>
      <span class="task-badge ${badgeClass[task.priority]}">${badgeLabels[task.priority]}</span>
      <button class="task-del" title="Delete task" aria-label="Delete task">🗑️</button>
    `;

    li.querySelector('.task-check').addEventListener('click', () => toggleTask(task.id));
    li.querySelector('.task-del').addEventListener('click',   () => deleteTask(task.id));

    list.appendChild(li);
  });
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ===== GO =====
init();
