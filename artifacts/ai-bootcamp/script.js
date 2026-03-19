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

/* ── Task Helpers ─────────────────────────────────────────────── */
function getCustomTasks(dayIdx) {
  return state.customTasks[String(dayIdx)] || [];
}

function getAllTasks(dayIdx) {
  return getCustomTasks(dayIdx);
}

function isTaskDone(taskId) {
  return !!state.completed[taskId];
}

function isDayComplete(dayIdx) {
  if (state.dayComplete[String(dayIdx)]) return true;
  const tasks = getAllTasks(dayIdx);
  return tasks.length > 0 && tasks.every(t => isTaskDone(t.id));
}

/* ── Plant Companion ──────────────────────────────────────────── */
const PLANT_STAGES = ['seedling','young','growing','thriving','blooming','perfect'];
const PLANT_MOODS = [
  'Just sprouted — complete a day to help me grow! 🌱',
  'One day down — I\'m stretching toward the light! 🌿',
  'Two days — my leaves are filling in nicely! 🌿',
  'Halfway there — I\'m growing tall and strong! 🌲',
  'Almost finished — look at these blossoms! 🌸',
  '🎊 All 5 days done — I\'m in full bloom! You did it!'
];

function updatePlant(doneDays) {
  const wrap = document.getElementById('plantWrap');
  const mood = document.getElementById('plantMood');
  if (!wrap || !mood) return;
  wrap.dataset.stage = PLANT_STAGES[doneDays];
  mood.textContent   = PLANT_MOODS[doneDays];
}

/* ── Overall Progress ─────────────────────────────────────────── */
function updateOverall() {
  const totalDays = BOOTCAMP.length;
  const doneDays  = BOOTCAMP.filter((_, i) => isDayComplete(i)).length;
  const pct = Math.round((doneDays / totalDays) * 100);

  document.getElementById('overallPct').textContent = pct + '%';
  document.getElementById('overallBar').style.width = pct + '%';

  const sub = doneDays === totalDays
    ? '🎊 All 5 days complete — you built your website!'
    : `${doneDays} of ${totalDays} days complete — ${totalDays - doneDays} to go!`;
  document.getElementById('overallSub').textContent = sub;

  updatePlant(doneDays);
}

/* ── Day Card (nav item) ──────────────────────────────────────── */
const NUM_CLASSES = ['day-num-1','day-num-2','day-num-3','day-num-4','day-num-5'];

function createDayCard(dayData, dayIdx) {
  const tasks    = getAllTasks(dayIdx);
  const done     = tasks.filter(t => isTaskDone(t.id)).length;
  const total    = tasks.length;
  const pct      = total ? Math.round((done / total) * 100) : (isDayComplete(dayIdx) ? 100 : 0);
  const complete = isDayComplete(dayIdx);

  const card = document.createElement('a');
  card.href  = `./day.html?day=${dayData.day}`;
  card.className = 'day-card' + (complete ? ' is-complete' : '');
  card.id = `day-card-${dayIdx}`;
  card.setAttribute('role', 'listitem');

  card.innerHTML = `
    <div class="day-num ${NUM_CLASSES[dayIdx]}">${complete ? '✓' : dayData.day}</div>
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
    <svg class="day-arrow" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M6.5 4L11.5 9L6.5 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  return card;
}

/* ── Init ─────────────────────────────────────────────────────── */
function init() {
  loadState();
  const list = document.getElementById('daysList');
  BOOTCAMP.forEach((day, idx) => list.appendChild(createDayCard(day, idx)));
  updateOverall();
}

init();
