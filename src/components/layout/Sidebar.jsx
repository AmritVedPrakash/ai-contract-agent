import { useEffect } from "react";
import { NavLink, Link } from "react-router-dom";
import {
  FilePlus2,
  FolderOpen,
  LayoutDashboard,
  ScanSearch,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import logoMark from "../../assets/icons/logo-mark.svg";
import { cn } from "../../utils/helpers.js";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/create", label: "Create Contract", icon: FilePlus2 },
  { to: "/review", label: "Review Contract", icon: ScanSearch },
  { to: "/contracts", label: "Manage Contracts", icon: FolderOpen },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className={cn(
          "fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line/25 bg-navy-900 transition-transform duration-300 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
        aria-label="Sidebar navigation"
      >
        <div className="flex h-16 items-center justify-between gap-3 border-b border-line/20 px-5">
          <Link
            to="/"
            onClick={onClose}
            className="focus-ring flex items-center gap-2.5 rounded-md"
          >
            <img
              src={logoMark}
              alt="ContractAI logo"
              className="h-9 w-9 rounded-lg"
            />
            <span className="text-lg font-bold tracking-tight text-white">
              Contract<span className="text-gold">AI</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="focus-ring rounded-md p-1.5 text-muted transition hover:bg-white/5 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 pb-2 pt-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted/60">
            Workspace
          </p>
        </div>

        <nav className="flex-1 space-y-1 px-3 pb-4">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition duration-200",
                  isActive
                    ? "bg-gold/10 text-white"
                    : "text-muted hover:bg-white/[0.04] hover:text-mist"
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      "absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-gold transition-opacity",
                      isActive ? "opacity-100" : "opacity-0"
                    )}
                    aria-hidden="true"
                  />
                  <Icon
                    className={cn(
                      "h-[18px] w-[18px] shrink-0 transition-colors",
                      isActive ? "text-gold" : "text-muted group-hover:text-gold-light"
                    )}
                    strokeWidth={1.9}
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-line/20 p-4">
          <div className="rounded-lg border border-line/30 bg-navy-850 p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-gold-light">
              <Sparkles className="h-3.5 w-3.5" />
              workspace
            </div>
            {/* <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
              AI reviews are simulated with mock data. All records stay in your
              browser.
            </p> */}
          </div>
          <p className="mt-3 px-1 text-[11px] text-muted/50">ContractAI v1.0</p>
        </div>
      </aside>
    </>
  );
}
