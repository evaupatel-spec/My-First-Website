import { motion } from "framer-motion";
import { Check, Trash2 } from "lucide-react";
import { Task } from "@/hooks/use-tasks";
import { cn } from "@/lib/utils";

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  const priorityColors = {
    low: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    high: "bg-rose-500/10 text-rose-400 border-rose-500/20",
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between p-4 sm:p-5 rounded-2xl border shadow-sm transition-all duration-300",
        task.completed 
          ? "bg-card/40 border-border/50" 
          : "bg-card border-border hover:border-primary/30 hover:shadow-[0_4px_20px_-4px_rgba(109,40,217,0.15)]"
      )}
    >
      <div className="flex items-center gap-4 flex-1 w-full">
        <button
          onClick={() => onToggle(task.id)}
          className={cn(
            "flex-shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card",
            task.completed 
              ? "bg-primary border-primary text-primary-foreground scale-95" 
              : "border-muted-foreground/40 hover:border-primary/70 bg-transparent text-transparent"
          )}
        >
          <Check className={cn("w-4 h-4 transition-transform duration-300", task.completed ? "scale-100" : "scale-0")} strokeWidth={3} />
        </button>
        
        <span 
          className={cn(
            "text-lg font-medium transition-all duration-300 break-words line-clamp-2",
            task.completed ? "line-through text-muted-foreground" : "text-foreground"
          )}
        >
          {task.title}
        </span>
      </div>

      <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end pl-11 sm:pl-0 mt-2 sm:mt-0">
        <span className={cn(
          "px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wider border",
          priorityColors[task.priority],
          task.completed && "opacity-50"
        )}>
          {task.priority}
        </span>
        
        <button
          onClick={() => onDelete(task.id)}
          className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-destructive"
          aria-label="Delete task"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </motion.div>
  );
}
