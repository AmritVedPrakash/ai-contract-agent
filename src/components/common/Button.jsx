import { Loader2 } from "lucide-react";
import { cn } from "../../utils/helpers.js";

const variants = {
  primary:
    "bg-gradient-to-r from-[#E0AA48] via-[#D99B2B] to-[#C98A24] text-[#07111B] shadow-[0_6px_18px_rgba(214,154,43,0.16)] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(214,154,43,0.28)]",
  secondary:
    "border border-line/70 bg-transparent text-gold-light hover:border-gold hover:bg-gold/10",
  subtle:
    "border border-line/40 bg-navy-850 text-mist hover:border-line/70 hover:bg-navy-800 hover:text-white",
  ghost: "text-mist hover:bg-white/5 hover:text-white",
  danger:
    "border border-red-500/30 bg-red-500/10 text-red-300 hover:border-red-400/50 hover:bg-red-500/20 hover:text-red-200",
  success:
    "border border-emerald-400/30 bg-emerald-500/15 text-emerald-300 hover:border-emerald-400/50 hover:bg-emerald-500/25 hover:text-emerald-200",
};

const sizes = {
  sm: "h-9 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-sm",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  loading = false,
  disabled,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        "focus-ring inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold transition duration-200 disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
