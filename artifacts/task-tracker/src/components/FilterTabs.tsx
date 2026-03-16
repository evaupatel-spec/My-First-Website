import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export type FilterType = 'all' | 'active' | 'done';

interface FilterTabsProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

export function FilterTabs({ activeFilter, onFilterChange }: FilterTabsProps) {
  const tabs: { label: string; value: FilterType }[] = [
    { label: 'All Tasks', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Completed', value: 'done' },
  ];

  return (
    <div className="inline-flex p-1.5 bg-muted/50 backdrop-blur-md rounded-2xl">
      {tabs.map((tab) => {
        const isActive = activeFilter === tab.value;
        return (
          <button
            key={tab.value}
            onClick={() => onFilterChange(tab.value)}
            className={cn(
              "relative px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
              isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {isActive && (
              <motion.div
                layoutId="activeFilterTab"
                className="absolute inset-0 bg-card rounded-xl shadow-md border border-border/50"
                initial={false}
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
