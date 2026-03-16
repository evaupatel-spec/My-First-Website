import { DivideIcon as LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: number | string;
  icon: typeof LucideIcon;
  colorClass: string;
}

export function StatCard({ title, value, icon: Icon, colorClass }: StatCardProps) {
  return (
    <div className="bg-card/50 backdrop-blur-sm p-5 rounded-3xl border border-border shadow-lg flex items-center gap-4 hover:bg-card hover:border-border/80 transition-all duration-300 group">
      <div className={cn("p-3.5 rounded-2xl transition-transform duration-300 group-hover:scale-110", colorClass)}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <p className="text-3xl font-display font-bold text-foreground mt-0.5">{value}</p>
      </div>
    </div>
  );
}
