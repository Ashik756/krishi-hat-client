import { cn } from "@/lib/utils";

const STATUS_STYLES = {
  open: "bg-primary-container text-on-primary-container",
  pending: "bg-[#FEF3C7] text-[#92400E]",
  confirmed: "bg-[#E0ECFF] text-[#1E40AF]",
  dispatched: "bg-[#F3E8FF] text-[#6B21A8]",
  delivered: "bg-[#DCFCE7] text-[#166534]",
  failed: "bg-[#FEE2E2] text-[#991B1B]",
  cancelled: "bg-[#FEE2E2] text-[#991B1B]",
  refund_pending: "bg-[#FFEDD5] text-[#9A3412]",
  unpaid: "bg-[#FEF3C7] text-[#92400E]",
  paid: "bg-[#DCFCE7] text-[#166534]",
  VALID: "bg-[#DCFCE7] text-[#166534]",
  FAILED: "bg-[#FEE2E2] text-[#991B1B]",
  CANCELLED: "bg-[#FEE2E2] text-[#991B1B]",
};

function labelFor(status) {
  const text = String(status || "").replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function StatusBadge({ status, label, className }) {
  if (!status) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold capitalize",
        STATUS_STYLES[status] || "bg-surface-container text-foreground",
        className,
      )}
    >
      {label || labelFor(status)}
    </span>
  );
}
