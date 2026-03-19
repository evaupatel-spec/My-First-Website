import { useState, useEffect, useRef } from "react";
import { Plant, PlantStage, Season } from "./components/Plant";

const STORAGE_KEY = "plant-pal-v1";

interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

interface StoredState {
  tasks: Task[];
  streak: number;
  lastCompletedAt: number | null;
}

interface PlantInfo {
  stage: PlantStage;
  health: number;
  mood: string;
  message: string;
}

function getSeason(): Season {
  const m = new Date().getMonth() + 1;
  if (m >= 3 && m <= 5) return "spring";
  if (m >= 6 && m <= 8) return "summer";
  if (m >= 9 && m <= 11) return "fall";
  return "winter";
}

const SEASON_LABELS: Record<Season, string> = {
  spring: "🌸 Spring",
  summer: "☀️ Summer",
  fall:   "🍂 Autumn",
  winter: "❄️ Winter",
};

function computePlantInfo(tasks: Task[], streak: number): PlantInfo {
  const total = tasks.length;

  if (total === 0) {
    return {
      stage: "seedling",
      health: 50,
      mood: "curious",
      message: "Plant me some tasks and watch me grow! 🌱",
    };
  }

  const now = Date.now();
  const completed = tasks.filter((t) => t.completed).length;
  const ratio = completed / total;

  const missedTasks = tasks.filter(
    (t) => !t.completed && now - t.createdAt > 4 * 60 * 60 * 1000
  );
  const missedRatio = missedTasks.length / total;

  if (missedRatio > 0.6 && ratio < 0.15) {
    return {
      stage: "dead",
      health: 0,
      mood: "lost",
      message: "I'm so thirsty... and those tasks are still waiting... 💀",
    };
  }
  if (ratio < 0.15 || missedRatio > 0.45) {
    return {
      stage: "wilting",
      health: 12,
      mood: "sad",
      message: "I'm feeling neglected. Please check off some tasks 😢",
    };
  }
  if (streak >= 5 || ratio === 1) {
    return {
      stage: "perfect",
      health: 100,
      mood: "ecstatic",
      message: "I'm in full bloom! You're absolutely amazing! 🌸✨",
    };
  }
  if (ratio >= 0.75 || streak >= 3) {
    return {
      stage: "blooming",
      health: 88,
      mood: "joyful",
      message: "Look at these blossoms! Keep that streak going! 🌺",
    };
  }
  if (ratio >= 0.5) {
    return {
      stage: "thriving",
      health: 68,
      mood: "happy",
      message: "I'm growing tall and strong! 🌿",
    };
  }
  if (ratio >= 0.3) {
    return {
      stage: "growing",
      health: 48,
      mood: "hopeful",
      message: "Getting there! Every checked task helps me grow 🌱",
    };
  }
  return {
    stage: "young",
    health: 28,
    mood: "content",
    message: "Just getting started — complete more tasks to help me flourish!",
  };
}

const MOOD_COLORS: Record<string, string> = {
  curious:  "bg-sky-50   text-sky-700   border-sky-200",
  lost:     "bg-stone-100 text-stone-500 border-stone-200",
  sad:      "bg-amber-50  text-amber-700 border-amber-200",
  content:  "bg-green-50  text-green-700 border-green-200",
  hopeful:  "bg-green-50  text-green-700 border-green-200",
  happy:    "bg-emerald-50 text-emerald-700 border-emerald-200",
  joyful:   "bg-pink-50   text-pink-700   border-pink-200",
  ecstatic: "bg-purple-50 text-purple-700 border-purple-200",
};

function loadState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { tasks: [], streak: 0, lastCompletedAt: null };
}

function saveState(s: StoredState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

export default function App() {
  const [state, setState] = useState<StoredState>(loadState);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const season = getSeason();
  const plant = computePlantInfo(state.tasks, state.streak);

  useEffect(() => {
    saveState(state);
  }, [state]);

  function addTask() {
    const text = input.trim();
    if (!text) return;
    const task: Task = { id: crypto.randomUUID(), text, completed: false, createdAt: Date.now() };
    setState((s) => ({ ...s, tasks: [...s.tasks, task] }));
    setInput("");
    inputRef.current?.focus();
  }

  function toggleTask(id: string) {
    setState((s) => {
      const tasks = s.tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      );
      const wasCompleted = s.tasks.find((t) => t.id === id)?.completed;
      const newStreak = wasCompleted ? Math.max(0, s.streak - 1) : s.streak + 1;
      return { ...s, tasks, streak: newStreak, lastCompletedAt: wasCompleted ? s.lastCompletedAt : Date.now() };
    });
  }

  function deleteTask(id: string) {
    setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }));
  }

  function clearAll() {
    setState((s) => ({ ...s, tasks: [], streak: 0 }));
  }

  const total = state.tasks.length;
  const done  = state.tasks.filter((t) => t.completed).length;
  const pct   = total > 0 ? Math.round((done / total) * 100) : 0;

  const moodClass = MOOD_COLORS[plant.mood] ?? MOOD_COLORS.content;

  const barColor =
    plant.stage === "dead" || plant.stage === "wilting"
      ? "bg-amber-400"
      : plant.stage === "perfect" || plant.stage === "blooming"
      ? "bg-pink-400"
      : "bg-emerald-500";

  return (
    <div className="min-h-screen bg-background flex flex-col items-center px-4 py-8">
      {/* Header */}
      <div className="w-full max-w-sm mb-2 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-foreground tracking-tight">Plant Pal</h1>
        <span className="text-sm text-muted-foreground">{SEASON_LABELS[season]}</span>
      </div>

      {/* Plant display */}
      <div className="w-56 h-72 flex items-end justify-center drop-shadow-sm">
        <Plant stage={plant.stage} season={season} health={plant.health} />
      </div>

      {/* Mood bubble */}
      <div className={`mt-3 px-4 py-2 rounded-2xl border text-sm font-medium max-w-xs text-center ${moodClass}`}>
        {plant.message}
      </div>

      {/* Progress card */}
      <div className="mt-5 w-full max-w-sm bg-card border border-card-border rounded-xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Progress</span>
          <span className="text-sm font-bold text-foreground tabular-nums">{pct}%</span>
        </div>
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${barColor}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs text-muted-foreground tabular-nums">{done} / {total} tasks</span>
          {state.streak >= 2 && (
            <span className="text-xs text-emerald-600 font-semibold">🔥 {state.streak} streak</span>
          )}
        </div>
      </div>

      {/* Task list */}
      <div className="mt-4 w-full max-w-sm bg-card border border-card-border rounded-xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <span className="text-sm font-semibold text-foreground">Tasks</span>
          {total > 0 && (
            <button
              onClick={clearAll}
              className="text-xs text-muted-foreground hover:text-destructive transition-colors"
            >
              Clear all
            </button>
          )}
        </div>

        {state.tasks.length === 0 ? (
          <div className="px-4 py-6 text-center text-sm text-muted-foreground">
            No tasks yet — add one below!
          </div>
        ) : (
          <ul>
            {state.tasks.map((task, i) => (
              <li
                key={task.id}
                className={`flex items-center gap-3 px-4 py-3 ${i < state.tasks.length - 1 ? "border-b border-border" : ""}`}
              >
                <button
                  onClick={() => toggleTask(task.id)}
                  className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                    task.completed
                      ? "bg-emerald-500 border-emerald-500"
                      : "border-muted-foreground/40 hover:border-emerald-400"
                  }`}
                >
                  {task.completed && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12">
                      <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
                <span className={`flex-1 text-sm ${task.completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
                  {task.text}
                </span>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="flex-shrink-0 text-muted-foreground/40 hover:text-destructive transition-colors text-xs px-1"
                  aria-label="Delete task"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Add task input */}
        <div className="flex items-center gap-2 px-4 py-3 border-t border-border bg-muted/30">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
            placeholder="Add a task..."
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
          />
          <button
            onClick={addTask}
            disabled={!input.trim()}
            className="px-3 py-1.5 bg-accent text-accent-foreground text-xs font-semibold rounded-md disabled:opacity-40 hover:opacity-90 transition-opacity"
          >
            + Add
          </button>
        </div>
      </div>

      {/* Stage legend */}
      <p className="mt-5 text-xs text-muted-foreground text-center max-w-xs">
        Complete tasks to grow your plant. Ignore them and it wilts. Finish them all and it blooms!
      </p>
    </div>
  );
}
