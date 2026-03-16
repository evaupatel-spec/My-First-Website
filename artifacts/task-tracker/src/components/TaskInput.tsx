import { useState } from "react";
import { Plus } from "lucide-react";
import { Priority } from "@/hooks/use-tasks";
import { cn } from "@/lib/utils";

interface TaskInputProps {
  onAdd: (title: string, priority: Priority) => void;
}

export function TaskInput({ onAdd }: TaskInputProps) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");

  const priorities: { value: Priority; label: string; activeClasses: string }[] = [
    { value: "low", label: "Low", activeClasses: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
    { value: "medium", label: "Medium", activeClasses: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
    { value: "high", label: "High", activeClasses: "bg-rose-500/15 text-rose-400 border-rose-500/30" },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim(), priority);
    setTitle("");
    setPriority("medium");
  };

  return (
    <form 
      onSubmit={handleSubmit} 
      className="bg-card/80 backdrop-blur-sm p-4 sm:p-5 rounded-3xl border border-border shadow-xl flex flex-col gap-5 focus-within:border-primary/40 focus-within:shadow-primary/5 transition-all duration-300"
    >
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What needs to be done?"
        className="bg-transparent border-none text-xl font-medium text-foreground placeholder:text-muted-foreground outline-none px-2 w-full"
      />
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-2">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground font-medium mr-2">Priority:</span>
          <div className="flex gap-2">
            {priorities.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setPriority(p.value)}
                className={cn(
                  "px-3.5 py-1.5 rounded-lg text-sm font-semibold border transition-all duration-200",
                  priority === p.value 
                    ? p.activeClasses 
                    : "bg-transparent text-muted-foreground border-transparent hover:bg-muted/50 hover:text-foreground"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        
        <button 
          type="submit" 
          disabled={!title.trim()} 
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all duration-200"
        >
          Add Task <Plus className="w-5 h-5" strokeWidth={3} />
        </button>
      </div>
    </form>
  );
}
