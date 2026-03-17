/* ── Bootcamp Data ────────────────────────────────────────────── */
const BOOTCAMP = [
  {
    day: 1,
    title: "Set Up & Dream Big",
    description: "Today you'll lay the foundation. You'll pick your website idea, get your tools ready, and start thinking like a web creator. AI is your co-pilot from day one!",
    congrats: "Amazing start! Your journey as a web builder has officially begun. 🚀",
    tasks: [
      { id: "1-1", text: "Choose your website idea (portfolio, business, blog, or something creative!)", emoji: "💡" },
      { id: "1-2", text: "Set up your Replit account and create your first project", emoji: "⚙️" },
      { id: "1-3", text: "Explore 3 AI tools: ChatGPT, Claude, and Gemini — try each one!", emoji: "🤖" },
      { id: "1-4", text: "Write a project brief using AI: describe your website, audience, and goals", emoji: "📝" },
      { id: "1-5", text: "Ask AI to generate 5 creative names for your website", emoji: "✨" },
      { id: "1-6", text: "Share your website idea in the cohort channel and give feedback to a peer", emoji: "🤝" },
    ]
  },
  {
    day: 2,
    title: "Design with AI",
    description: "Today is all about look and feel. You'll use AI to create a stunning visual identity — colors, fonts, layout — before writing a single line of code.",
    congrats: "Your design is looking incredible! You've got a real vision now. 🎨",
    tasks: [
      { id: "2-1", text: "Generate a color palette using AI (prompt: 'Give me a 5-color palette for a [your website type] that feels [adjective]')", emoji: "🎨" },
      { id: "2-2", text: "Ask AI to describe your ideal website layout — then sketch it on paper or a whiteboard", emoji: "📐" },
      { id: "2-3", text: "Write all your website copy (headlines, about text, CTAs) with AI assistance", emoji: "✍️" },
      { id: "2-4", text: "Generate a logo concept — describe your brand to AI and refine the description", emoji: "🔷" },
      { id: "2-5", text: "Choose your typography: Ask AI to recommend font pairings that match your vibe", emoji: "🅰️" },
      { id: "2-6", text: "Get peer feedback on your design plan — share in the cohort channel", emoji: "💬" },
    ]
  },
  {
    day: 3,
    title: "Build with AI",
    description: "Time to write code! Don't worry — AI will help you every step of the way. You'll build the core structure and style of your site today.",
    congrats: "Your website is alive! That's real code you wrote — be proud! 💻",
    tasks: [
      { id: "3-1", text: "Build your HTML structure with AI: paste your design plan and ask for a semantic HTML skeleton", emoji: "🏗️" },
      { id: "3-2", text: "Add your CSS: ask AI to generate styles matching your color palette and font choices", emoji: "🎨" },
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
      { id: "4-3", text: "Source and add images: use free sites like Unsplash or Pexels, or generate with AI", emoji: "🖼️" },
      { id: "4-4", text: "Test on mobile, tablet, and desktop — fix any layout issues with AI help", emoji: "📲" },
      { id: "4-5", text: "Write SEO meta tags and an Open Graph description (ask AI to generate them)", emoji: "🔍" },
      { id: "4-6", text: "Cross-browser test in Chrome, Firefox, and Safari — fix any differences", emoji: "🌐" },
    ]
  },
  {
    day: 5,
    title: "Launch & Celebrate",
    description: "This is the big day! You'll deploy your website to the world, prepare your presentation, and celebrate five days of incredible work.",
    congrats: "🎊 YOU DID IT! Your website is live and you're officially a web builder. Share it with the world!",
    tasks: [
      { id: "5-1", text: "Final review: ask AI to audit your code for any bugs, accessibility issues, or improvements", emoji: "🔬" },
      { id: "5-2", text: "Deploy your website live on Replit (click 'Publish' in the toolbar)", emoji: "🚀" },
      { id: "5-3", text: "Share your live URL in the cohort channel — you've earned it!", emoji: "🔗" },
      { id: "5-4", text: "Write a project reflection with AI: what did you build, what did you learn, what's next?", emoji: "📖" },
      { id: "5-5", text: "Prepare a 3-minute presentation: your idea, your process, a live demo, and one thing you're proud of", emoji: "🎤" },
      { id: "5-6", text: "Present to the cohort and celebrate — you built a real website with AI in 5 days! 🥂", emoji: "🎉" },
    ]
  }
];

const STORAGE_KEY = 'ai-bootcamp-v1';

/* ── State ────────────────────────────────────────────────────── */
let progress = {};

function loadProgress() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    progress = saved ? JSON.parse(saved) : {};
  } catch {
    progress = {};
  }
}

function saveProgress() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function isTaskDone(taskId) {
  return !!progress[taskId];
}

function toggleTask(taskId, dayIdx) {
  progress[taskId] = !progress[taskId];
  saveProgress();
  updateDayCard(dayIdx);
  updateOverall();

  if (isDayComplete(dayIdx)) {
    const wasAlreadyShown = progress[`__congrats_shown_day_${dayIdx}`];
    if (!wasAlreadyShown) {
      progress[`__congrats_shown_day_${dayIdx}`] = true;
      saveProgress();
      showToast(dayIdx);
    }
  }
}

function isDayComplete(dayIdx) {
  return BOOTCAMP[dayIdx].tasks.every(t => isTaskDone(t.id));
}

/* ── Overall Progress ─────────────────────────────────────────── */
function updateOverall() {
  const allTasks = BOOTCAMP.flatMap(d => d.tasks);
  const done = allTasks.filter(t => isTaskDone(t.id)).length;
  const total = allTasks.length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  document.getElementById('overallPct').textContent = pct + '%';
  document.getElementById('overallBar').style.width = pct + '%';

  const sub = done === total
    ? `🎊 All ${total} tasks complete — you built your website!`
    : `${done} of ${total} tasks complete — ${total - done} to go!`;
  document.getElementById('overallSub').textContent = sub;
}

/* ── Day Card Render ──────────────────────────────────────────── */
function getDayStats(dayIdx) {
  const tasks = BOOTCAMP[dayIdx].tasks;
  const done = tasks.filter(t => isTaskDone(t.id)).length;
  return { done, total: tasks.length, pct: tasks.length ? Math.round((done / tasks.length) * 100) : 0 };
}

function updateDayCard(dayIdx) {
  const card = document.getElementById(`day-card-${dayIdx}`);
  if (!card) return;

  const { done, total, pct } = getDayStats(dayIdx);
  const complete = done === total;

  card.classList.toggle('is-complete', complete);

  card.querySelector('.day-pct').textContent = pct + '%';
  card.querySelector('.mini-bar-fill').style.width = pct + '%';
  card.querySelector('.day-bar-fill').style.width = pct + '%';
  card.querySelector('.day-progress-count').textContent = `${done} / ${total}`;

  const tasks = BOOTCAMP[dayIdx].tasks;
  tasks.forEach(task => {
    const item = card.querySelector(`[data-task-id="${task.id}"]`);
    if (!item) return;
    const done = isTaskDone(task.id);
    item.classList.toggle('done', done);
  });
}

function createDayCard(dayData, dayIdx) {
  const { done, total, pct } = getDayStats(dayIdx);
  const complete = done === total;

  const card = document.createElement('div');
  card.className = 'day-card' + (complete ? ' is-complete' : '');
  card.id = `day-card-${dayIdx}`;

  const numColors = ['day-num-1','day-num-2','day-num-3','day-num-4','day-num-5'];

  card.innerHTML = `
    <div class="day-header" id="day-header-${dayIdx}" aria-expanded="false" role="button" tabindex="0">
      <div class="day-num ${numColors[dayIdx]}">
        ${complete ? '✓' : dayData.day}
      </div>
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
          </div>

          <ul class="task-list">
            ${dayData.tasks.map(task => {
              const checked = isTaskDone(task.id);
              return `
              <li class="task-item${checked ? ' done' : ''}" data-task-id="${task.id}" role="checkbox" aria-checked="${checked}" tabindex="0">
                <div class="task-check">
                  <span class="task-check-mark">✓</span>
                </div>
                <span class="task-emoji">${task.emoji}</span>
                <span class="task-text">${task.text}</span>
              </li>`;
            }).join('')}
          </ul>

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
  const body   = card.querySelector(`#day-body-${dayIdx}`);

  function toggle() {
    const isOpen = card.classList.toggle('is-open');
    header.setAttribute('aria-expanded', isOpen);
  }

  header.addEventListener('click', toggle);
  header.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });

  card.querySelectorAll('.task-item').forEach(item => {
    const taskId = item.dataset.taskId;

    function handleToggle() { toggleTask(taskId, dayIdx); }

    item.addEventListener('click', handleToggle);
    item.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); handleToggle(); } });
  });

  return card;
}

/* ── Toast ────────────────────────────────────────────────────── */
let toastTimer = null;

function showToast(dayIdx) {
  const day = BOOTCAMP[dayIdx];
  const icons = ['🚀','🎨','💻','✨','🎊'];
  const messages = [
    'Keep the momentum going — Day 2 awaits!',
    'Your design skills are leveling up fast!',
    'Real code, real website — you\'re doing it!',
    'Almost there! Your site looks incredible!',
    'Share your site with the world — you earned it!',
  ];

  document.getElementById('toastIcon').textContent = icons[dayIdx] || '🎉';
  document.getElementById('toastTitle').textContent = `Day ${day.day} Complete!`;
  document.getElementById('toastMsg').textContent = messages[dayIdx] || 'Amazing work — keep the momentum going!';

  const toast = document.getElementById('toast');
  toast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.classList.remove('show'); }, 5000);
}

/* ── Init ─────────────────────────────────────────────────────── */
function init() {
  loadProgress();

  const list = document.getElementById('daysList');
  BOOTCAMP.forEach((day, idx) => {
    list.appendChild(createDayCard(day, idx));
  });

  updateOverall();

  const today = new Date().getDay();
  const dayMap = { 1:0, 2:1, 3:2, 4:3, 5:4 };
  const autoOpen = dayMap[today] ?? 0;
  const targetCard = document.getElementById(`day-card-${autoOpen}`);
  if (targetCard) {
    targetCard.classList.add('is-open');
    targetCard.querySelector(`#day-header-${autoOpen}`).setAttribute('aria-expanded', 'true');
  }
}

init();
