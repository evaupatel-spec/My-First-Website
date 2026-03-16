import { useState, useRef } from "react";
import { Trash2, Plus, Check } from "lucide-react";
import { useWeekly, DAYS, DayKey } from "@/hooks/use-weekly";

function getTodayKey(): DayKey {
  const day = new Date().getDay();
  const map: Record<number, DayKey> = {
    0: 'sunday', 1: 'monday', 2: 'tuesday', 3: 'wednesday',
    4: 'thursday', 5: 'friday', 6: 'saturday',
  };
  return map[day];
}

function getWeekRange(): string {
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${fmt(monday)} – ${fmt(sunday)}`;
}

function WeekProgressRing({ weekData }: { weekData: ReturnType<typeof useWeekly>['weekData'] }) {
  const allItems = Object.values(weekData).flat();
  const total = allItems.length;
  const checked = allItems.filter(i => i.checked).length;
  const pct = total === 0 ? 0 : Math.round((checked / total) * 100);

  const size = 88;
  const strokeWidth = 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted/30"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="text-primary transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold text-foreground leading-none">{pct}%</span>
        <span className="text-[10px] text-muted-foreground mt-0.5">{checked}/{total}</span>
      </div>
    </div>
  );
}

interface DayCardProps {
  dayKey: DayKey;
  label: string;
  isToday: boolean;
  items: { id: string; text: string; checked: boolean }[];
  onAdd: (day: DayKey, text: string) => void;
  onToggle: (day: DayKey, id: string) => void;
  onDelete: (day: DayKey, id: string) => void;
}

function DayCard({ dayKey, label, isToday, items, onAdd, onToggle, onDelete }: DayCardProps) {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAdd = () => {
    if (!input.trim()) return;
    onAdd(dayKey, input);
    setInput("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleAdd();
  };

  const checkedCount = items.filter(i => i.checked).length;

  return (
    <div
      className={`flex flex-col rounded-2xl border p-4 gap-3 transition-all ${
        isToday
          ? "border-primary/50 bg-primary/5 shadow-lg shadow-primary/10"
          : "border-border bg-card"
      }`}
    >
      {/* Day header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`text-sm font-bold tracking-wide uppercase ${isToday ? "text-primary" : "text-muted-foreground"}`}>
            {label}
          </span>
          {isToday && (
            <span className="text-[10px] font-semibold bg-primary text-primary-foreground px-1.5 py-0.5 rounded-full">
              Today
            </span>
          )}
        </div>
        {items.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {checkedCount}/{items.length}
          </span>
        )}
      </div>

      {/* Items */}
      <ul className="flex flex-col gap-1.5 min-h-[20px]">
        {items.map(item => (
          <li key={item.id} className="flex items-center gap-2 group">
            <button
              onClick={() => onToggle(dayKey, item.id)}
              className={`shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                item.checked
                  ? "bg-primary border-primary"
                  : "border-border hover:border-primary/60"
              }`}
            >
              {item.checked && <Check className="w-3 h-3 text-primary-foreground" strokeWidth={3} />}
            </button>
            <span
              className={`flex-1 text-sm transition-all ${
                item.checked ? "line-through text-muted-foreground" : "text-foreground"
              }`}
            >
              {item.text}
            </span>
            <button
              onClick={() => onDelete(dayKey, item.id)}
              className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all p-0.5 rounded"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </li>
        ))}
      </ul>

      {/* Add input */}
      <div className="flex items-center gap-2 mt-auto pt-1">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add item..."
          className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 outline-none border-b border-border focus:border-primary/50 pb-0.5 transition-colors"
        />
        <button
          onClick={handleAdd}
          disabled={!input.trim()}
          className="shrink-0 w-6 h-6 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const { weekData, addItem, toggleItem, deleteItem } = useWeekly();
  const todayKey = getTodayKey();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">

        {/* Header */}
        <div className="mb-8 flex items-center justify-between gap-6">
          <div>
            <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest mb-1">
              Weekly Checklist
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground">
              {getWeekRange()}
            </h1>
          </div>
          <WeekProgressRing weekData={weekData} />
        </div>

        {/* Day grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-3">
          {DAYS.map(({ key, label }) => (
            <DayCard
              key={key}
              dayKey={key}
              label={label}
              isToday={key === todayKey}
              items={weekData[key]}
              onAdd={addItem}
              onToggle={toggleItem}
              onDelete={deleteItem}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
