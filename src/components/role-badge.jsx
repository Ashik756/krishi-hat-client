import { cn } from "@/lib/utils";

const STYLES = {
  user: "bg-[#E0ECFF] text-[#1E40AF]",
  operator: "bg-accent-container text-on-accent-container",
  admin: "bg-primary-container text-on-primary-container",
};

export function RoleBadge({ role = "user", className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold capitalize",
        STYLES[role] || STYLES.user,
        className,
      )}
    >
      {role}
    </span>
  );
}
