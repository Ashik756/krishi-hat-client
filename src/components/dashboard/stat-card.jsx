import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const TONES = {
  green: "bg-primary-container text-primary",
  blue: "bg-[#E0ECFF] text-[#1E40AF]",
  amber: "bg-accent-container text-on-accent-container",
  purple: "bg-[#F3E8FF] text-[#6B21A8]",
};

export function StatCard({ icon: Icon, label, value, hint, tone = "green", badge, valueClassName }) {
  return (
    <div className="flex h-full flex-col rounded-lg border border-border/70 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-bold text-foreground/80">{label}</p>
        {Icon && (
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-md",
              TONES[tone] || TONES.green,
            )}
          >
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <p
          className={cn(
            "font-display text-3xl font-bold leading-none tracking-tight tabular-nums",
            valueClassName,
          )}
        >
          {value}
        </p>
        {badge}
      </div>
      {hint && <p className="mt-3 text-xs leading-5 text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function StatCardsSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-lg border border-border/70 bg-white p-5 shadow-card"
        >
          <div className="flex items-start justify-between gap-3">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-9 w-9 rounded-md" />
          </div>
          <Skeleton className="mt-4 h-8 w-28" />
          <Skeleton className="mt-3 h-3.5 w-32" />
        </div>
      ))}
    </div>
  );
}
