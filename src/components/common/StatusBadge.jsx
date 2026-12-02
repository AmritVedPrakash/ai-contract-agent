import { cn } from "../../utils/helpers.js";

const styles = {
  Draft: {
    className: "border-slate-400/20 bg-slate-400/10 text-slate-300",
    dot: "bg-slate-400",
  },
  "Under Review": {
    className: "border-amber-400/25 bg-amber-400/10 text-amber-300",
    dot: "bg-amber-400",
  },
  Approved: {
    className: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
    dot: "bg-emerald-400",
  },
  Rejected: {
    className: "border-red-400/25 bg-red-400/10 text-red-300",
    dot: "bg-red-400",
  },
  Expired: {
    className: "border-white/10 bg-white/5 text-[#93A5B3]",
    dot: "bg-[#5F7180]",
  },
};

export default function StatusBadge({ status, size = "md", className }) {
  const meta = styles[status] || styles.Draft;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-medium",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        meta.className,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} aria-hidden="true" />
      {status}
    </span>
  );
}
