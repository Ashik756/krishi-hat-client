import { cn } from "@/lib/utils";

// options: [{ label, value, count? }]
export function FilterTabs({ options, value, onChange, className }) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {options.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "cursor-pointer rounded-full px-4 py-1.5 text-sm font-semibold transition-colors",
              active
                ? "bg-primary text-on-primary"
                : "border border-border bg-white text-foreground/75 hover:bg-surface-low",
            )}
          >
            {option.label}
            {option.count !== undefined ? ` (${option.count})` : ""}
          </button>
        );
      })}
    </div>
  );
}
