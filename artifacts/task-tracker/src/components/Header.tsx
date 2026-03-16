import { TaskStats } from "@/hooks/use-tasks";
import { ProgressRing } from "./ProgressRing";

interface HeaderProps {
  stats: TaskStats;
}

export function Header({ stats }: HeaderProps) {
  const date = new Intl.DateTimeFormat('en-US', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric' 
  }).format(new Date());

  return (
    <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 py-8">
      <div>
        <p className="text-primary font-medium tracking-wide mb-1 uppercase text-sm">Daily Overview</p>
        <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground mb-3">
          {date}
        </h1>
        <p className="text-muted-foreground text-lg">
          {stats.remaining === 0 && stats.total > 0
            ? "You're all caught up for today! 🌟" 
            : stats.total === 0 
              ? "Let's add some tasks to get started."
              : `You have ${stats.remaining} task${stats.remaining === 1 ? '' : 's'} remaining.`}
        </p>
      </div>
      <ProgressRing percentage={stats.percentage} />
    </header>
  );
}
