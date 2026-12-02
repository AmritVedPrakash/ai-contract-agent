import { Loader2 } from "lucide-react";
import { cn } from "../../utils/helpers.js";

export default function Loader({ label = "Loading…", className }) {
  return (
    <div
      className={cn(
        "flex items-center justify-center gap-2.5 text-sm text-muted",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-4 w-4 animate-spin text-gold" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function PageLoader({ label = "Loading workspace…" }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Loader label={label} />
    </div>
  );
}
