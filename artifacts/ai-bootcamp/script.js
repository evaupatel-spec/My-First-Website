/* ── Bootcamp Curriculum ──────────────────────────────────────── */
const BOOTCAMP = [
  {
    day: 1,
    title: "Set Up & Dream Big",
    description: "Today you'll lay the foundation. Pick your website idea, get your tools ready, and start thinking like a web creator. AI is your co-pilot from day one!",
    congrats: "Amazing start! Your journey as a web builder has officially begun. 🚀",
    tasks: [
      { id: "1-1", text: "Choose your website idea (portfolio, business, blog, or something creative!)", emoji: "💡" },
      { id: "1-2", text: "Set up your Replit account and create your first project", emoji: "⚙️" },
      { id: "1-3", text: "Explore 3 AI tools: ChatGPT, Claude, and Gemini — try each one!", emoji: "🤖" },
      { id: "1-4", text: "Write a project brief using AI: describe your website, audience, and goals", emoji: "📝" },
      { id: "1-5", text: "Ask AI to generate 5 creative names for your website", emoji: "✨" },
      { id: "1-6", text: "Share your idea in the cohort channel and give feedback to a peer", emoji: "🤝" },
    ]
  },
  {
    day: 2,
    title: "Design with AI",
    description: "Today is all about look and feel. Use AI to create a stunning visual identity — colors, fonts, layout — before writing a single line of code.",
    congrats: "Your design is looking incredible! You've got a real vision now. 🎨",
    tasks: [
      { id: "2-1", text: "Generate a color palette using AI (prompt: 'Give me 5 colors for a [type] website that feels [adjective]')", emoji: "🎨" },
      { id: "2-2", text: "Ask AI to describe your ideal layout — then sketch it on paper or a whiteboard", emoji: "📐" },
      { id: "2-3", text: "Write your website copy (headlines, about text, CTAs) with AI assistance", emoji: "✍️" },
      { id: "2-4", text: "Generate a logo concept — describe your brand to AI and refine the idea", emoji: "🔷" },
      { id: "2-5", text: "Choose your typography: ask AI to recommend font pairings that match your vibe", emoji: "🅰️" },
      { id: "2-6", text: "Get peer feedback on your design plan — share in the cohort channel", emoji: "💬" },
    ]
  },
  {
    day: 3,
    title: "Build with AI",
    description: "Time to write code! Don't worry — AI will help you every step of the way. You'll build the core structure and style of your site today.",
    congrats: "Your website is alive! That's real code you wrote — be proud! 💻",
    tasks: [
      { id: "3-1", text: "Build your HTML structure with AI: paste your design plan and ask for a semantic skeleton", emoji: "🏗️" },
      { id: "3-2", text: "Add your CSS: ask AI to generate styles matching your color palette and fonts", emoji: "🎨" },
      { id: "3-3", text: "Build your hero section — the big first impression at the top of your page", emoji: "⭐" },
      { id: "3-4", text: "Create a responsive navigation menu with your page links", emoji: "🧭" },
      { id: "3-5", text: "Build your main content section (about, services, portfolio, or blog posts)", emoji: "📄" },
      { id: "3-6", text: "Make it mobile-friendly: ask AI to add responsive CSS breakpoints", emoji: "📱" },
    ]
  },
  {
    day: 4,
    title: "Polish & Level Up",
    description: "Your site exists — now make it shine! Today you'll add interactive features, media, animations, and make sure it's optimized and professional.",
    congrats: "This is genuinely impressive work. Your site is polished and professional! ✨",
    tasks: [
      { id: "4-1", text: "Add a contact form with validation (ask AI to generate the HTML + JS)", emoji: "📬" },
      { id: "4-2", text: "Add smooth scroll animations and CSS transitions to make it feel alive", emoji: "💫" },
      { id: "4-3", text: "Source and add images: use Unsplash, Pexels, or generate with AI", emoji: "🖼️" },
      { id: "4-4", text: "Test on mobile, tablet, and desktop — fix any layout issues with AI help", emoji: "📲" },
      { id: "4-5", text: "Write SEO meta tags and an Open Graph description (ask AI to generate them)", emoji: "🔍" },
      { id: "4-6", text: "Cross-browser test in Chrome, Firefox, and Safari — fix any differences", emoji: "🌐" },
    ]
  },
  {
    day: 5,
    title: "Launch & Celebrate",
    description: "This is the big day! You'll deploy your website to the world, prepare your presentation, and celebrate five days of incredible work.",
    congrats: "🎊 YOU DID IT! Your website is live — you're officially a web builder. Share it with the world!",
    tasks: [
      { id: "5-1", text: "Final review: ask AI to audit your code for bugs, accessibility issues, or improvements", emoji: "🔬" },
      { id: "5-2", text: "Deploy your website live on Replit (click 'Publish' in the toolbar)", emoji: "🚀" },
      { id: "5-3", text: "Share your live URL in the cohort channel — you've earned it!", emoji: "🔗" },
      { id: "5-4", text: "Write a project reflection: what did you build, what did you learn, what's next?", emoji: "📖" },
      { id: "5-5", text: "Prepare a 3-minute presentation: your idea, your process, a live demo, and one thing you're proud of", emoji: "🎤" },
      { id: "5-6", text: "Present to the cohort and celebrate — you built a real website with AI in 5 days! 🥂", emoji: "🎉" },
    ]
  }
];

const STORAGE_KEY = 'ai-bootcamp-v2';

/* ── State ────────────────────────────────────────────────────── */
let state = {
  completed:     {},   // { taskId: true }
  customTasks:   {},   // { "dayIdx": [{id, text}] }
  hiddenTasks:   {},   // { taskId: true }  — built-in tasks deleted by user
  congratsShown: {}    // { "dayIdx": true }
};

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      state = { ...state, ...parsed };
    }
  } catch { state = { completed: {}, customTasks: {}, hiddenTasks: {}, congratsShown: {} }; }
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
  const tasks = getAllTasks(dayIdx);
  return tasks.length > 0 && tasks.every(t => isTaskDone(t.id));
}

/* ── Task Actions ─────────────────────────────────────────────── */
function toggleTask(taskId, dayIdx) {
  state.completed[taskId] = !state.completed[taskId];
  saveState();
  updateDayCard(dayIdx);
  updateOverall();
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
  const tasks    = getAllTasks(dayIdx);
  const allDone  = tasks.every(t => isTaskDone(t.id));
  tasks.forEach(t => { state.completed[t.id] = !allDone; });
  saveState();
  if (!allDone) {
    if (!state.congratsShown[dayIdx]) {
      state.congratsShown[dayIdx] = true;
      saveState();
      showToast(dayIdx);
    }
  } else {
    state.congratsShown[dayIdx] = false;
    saveState();
  }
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
  let totalDone = 0, totalAll = 0;
  BOOTCAMP.forEach((_, idx) => {
    const tasks = getAllTasks(idx);
    totalAll  += tasks.length;
    totalDone += tasks.filter(t => isTaskDone(t.id)).length;
  });

  const pct = totalAll ? Math.round((totalDone / totalAll) * 100) : 0;
  document.getElementById('overallPct').textContent = pct + '%';
  document.getElementById('overallBar').style.width = pct + '%';

  const sub = totalDone === totalAll && totalAll > 0
    ? `🎊 All ${totalAll} tasks complete — you built your website!`
    : `${totalDone} of ${totalAll} tasks complete${totalAll - totalDone > 0 ? ' — ' + (totalAll - totalDone) + ' to go!' : ''}`;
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

  getAllTasks(dayIdx).forEach(task => {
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
          <p class="day-desc">${dayData.description}</p>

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
