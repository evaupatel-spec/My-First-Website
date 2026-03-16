import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { ListTodo, CheckCircle2, CircleDashed } from "lucide-react";
import { useTasks } from "@/hooks/use-tasks";
import { Header } from "@/components/Header";
import { StatCard } from "@/components/StatCard";
import { TaskInput } from "@/components/TaskInput";
import { FilterTabs, FilterType } from "@/components/FilterTabs";
import { TaskItem } from "@/components/TaskItem";

export default function Home() {
  const { tasks, stats, addTask, toggleTask, deleteTask, clearCompleted } = useTasks();
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed;
    if (filter === 'done') return task.completed;
    return true;
  });

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <Header stats={stats} />
        
        <main className="space-y-8">
          {/* Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatCard 
              title="Total Tasks" 
              value={stats.total} 
              icon={ListTodo} 
              colorClass="bg-blue-500/10 text-blue-500" 
            />
            <StatCard 
              title="Completed" 
              value={stats.completed} 
              icon={CheckCircle2} 
              colorClass="bg-emerald-500/10 text-emerald-500" 
            />
            <StatCard 
              title="Remaining" 
              value={stats.remaining} 
              icon={CircleDashed} 
              colorClass="bg-amber-500/10 text-amber-500" 
            />
          </div>

          {/* Add Task Input */}
          <section className="pt-4">
            <TaskInput onAdd={addTask} />
          </section>

          {/* Task List Section */}
          <section className="space-y-6 pt-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <FilterTabs activeFilter={filter} onFilterChange={setFilter} />
              
              {stats.completed > 0 && (
                <button
                  onClick={clearCompleted}
                  className="text-sm font-semibold text-muted-foreground hover:text-foreground px-4 py-2 rounded-xl hover:bg-muted/50 transition-colors"
                >
                  Clear completed
                </button>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <AnimatePresence mode="popLayout">
                {filteredTasks.length > 0 ? (
                  filteredTasks.map(task => (
                    <TaskItem 
                      key={task.id} 
                      task={task} 
                      onToggle={toggleTask} 
                      onDelete={deleteTask} 
                    />
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                    <img 
                      src={`${import.meta.env.BASE_URL}images/empty-state.png`} 
                      alt="No tasks found" 
                      className="w-56 h-56 object-contain opacity-80 mb-6 drop-shadow-2xl" 
                    />
                    <h3 className="text-2xl font-display font-bold text-foreground mb-2">
                      {filter === 'all' ? "No tasks yet" : filter === 'active' ? "No active tasks" : "No completed tasks"}
                    </h3>
                    <p className="text-muted-foreground max-w-sm">
                      {filter === 'all' 
                        ? "Add a task above to start tracking your day." 
                        : filter === 'active' 
                          ? "You've finished everything! Time to relax or add more tasks." 
                          : "You haven't completed any tasks yet. Keep going!"}
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
