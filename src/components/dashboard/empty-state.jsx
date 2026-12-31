import { cn } from "@/lib/utils";

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cn("flex flex-col items-center gap-3 px-6 py-14 text-center", className)}>
      {Icon && (
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-container text-primary">
          <Icon className="h-6 w-6" />
        </span>
      )}
      <h2 className="text-xl font-bold">{title}</h2>
      {description && (
        <p className="max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
