import { cn } from "../../utils/helpers.js";

export const riskMeta = {
  Low: {
    label: "Low risk",
    text: "text-emerald-300",
    badge: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
    dot: "bg-emerald-400",
    bar: "bg-emerald-400",
    panel: "border-emerald-400/25 bg-emerald-400/[0.06]",
  },
  Medium: {
    label: "Medium risk",
    text: "text-amber-300",
    badge: "border-amber-400/25 bg-amber-400/10 text-amber-300",
    dot: "bg-amber-400",
    bar: "bg-amber-400",
    panel: "border-amber-400/25 bg-amber-400/[0.06]",
  },
  High: {
    label: "High risk",
    text: "text-red-300",
    badge: "border-red-400/25 bg-red-400/10 text-red-300",
    dot: "bg-red-400",
    bar: "bg-red-400",
    panel: "border-red-400/25 bg-red-400/[0.06]",
  },
};

export default function RiskIndicator({
  level = "Medium",
  score,
  showScore = false,
  size = "md",
  className,
}) {
  const meta = riskMeta[level] || riskMeta.Medium;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-medium",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        meta.badge,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} aria-hidden="true" />
      {meta.label}
      {showScore && score != null && (
        <span className="opacity-70">· {score}/100</span>
      )}
    </span>
  );
}
