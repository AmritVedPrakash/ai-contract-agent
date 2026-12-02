import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  ChevronDown,
  Clock3,
  Menu,
  Search,
  Settings as SettingsIcon,
  Sparkles,
} from "lucide-react";
import { defaultSettings } from "../../data/mockContracts.js";
import { useContracts } from "../../hooks/useContracts.js";
import { cn, daysUntil, getInitials } from "../../utils/helpers.js";

const SETTINGS_KEY = "contractai.settings.v1";

function buildNotifications(contracts = []) {
  const list = [];

  for (const contract of contracts) {
    const remaining = daysUntil(contract.expiryDate);

    if (remaining !== null && remaining < 0) {
      list.push({
        key: `expired-${contract.id}`,
        icon: AlertTriangle,
        title: "Contract expired",
        detail: `${contract.title} — ${Math.abs(remaining)}d ago`,
        to: `/contracts/${contract.id}`,
        rank: 0,
      });
    } else if (remaining !== null && remaining <= 60) {
      list.push({
        key: `expiring-${contract.id}`,
        icon: CalendarClock,
        title: remaining === 0 ? "Contract expires today" : "Contract expiring soon",
        detail:
          remaining === 0
            ? contract.title
            : `${contract.title} — ${remaining}d left`,
        to: `/contracts/${contract.id}`,
        rank: remaining === 0 ? 1 : 2,
      });
    }

    if (contract.status === "Under Review") {
      list.push({
        key: `review-${contract.id}`,
        icon: Clock3,
        title: "Review pending",
        detail: contract.title,
        to: `/contracts/${contract.id}`,
        rank: 3,
      });
    }

    if (contract.review && contract.status !== "Rejected") {
      list.push({
        key: `aireview-${contract.id}`,
        icon: Sparkles,
        title: "AI review ready",
        detail: contract.title,
        to: `/review?contractId=${contract.id}`,
        rank: 4,
      });
    }
  }

  return list.sort((a, b) => a.rank - b.rank).slice(0, 8);
}

function getPageMeta(pathname) {
  if (pathname === "/") return { title: "Dashboard", eyebrow: "Workspace overview" };
  if (pathname === "/create")
    return { title: "Create Contract", eyebrow: "New agreement" };
  if (pathname.startsWith("/create/"))
    return { title: "Edit Contract", eyebrow: "Update agreement" };
  if (pathname === "/review")
    return { title: "Review Contract", eyebrow: "AI contract review" };
  if (pathname === "/contracts")
    return { title: "Manage Contracts", eyebrow: "All agreements" };
  if (pathname.startsWith("/contracts/"))
    return { title: "Contract Details", eyebrow: "Agreement record" };
  if (pathname === "/settings")
    return { title: "Settings", eyebrow: "Workspace preferences" };
  return { title: "Dashboard", eyebrow: "Workspace" };
}

function readProfile() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings;
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {
    return defaultSettings;
  }
}

export default function Navbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { contracts } = useContracts();
  const [search, setSearch] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profile, setProfile] = useState(readProfile);
  const notificationsRef = useRef(null);
  const profileRef = useRef(null);
  const meta = getPageMeta(pathname);
  const notifications = useMemo(() => buildNotifications(contracts), [contracts]);

  useEffect(() => {
    setNotificationsOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleSettings() {
      setProfile(readProfile());
    }
    window.addEventListener("contractai:settings", handleSettings);
    return () => window.removeEventListener("contractai:settings", handleSettings);
  }, []);

  useEffect(() => {
    function handlePointerDown(event) {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target)
      ) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/contracts?q=${encodeURIComponent(query)}` : "/contracts");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line/20 bg-navy-950/85 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="focus-ring rounded-lg border border-line/30 p-2 text-mist transition hover:border-line/60 hover:text-white lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <p className="hidden text-[10px] font-medium uppercase tracking-[0.18em] text-muted/60 sm:block">
            {meta.eyebrow}
          </p>
          <h1 className="truncate text-base font-semibold text-white sm:text-lg">
            {meta.title}
          </h1>
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <form onSubmit={handleSearch} className="relative hidden md:block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search contracts"
              aria-label="Search contracts"
              className="h-9 w-48 rounded-lg border border-line/30 bg-navy-900 pl-9 pr-3 text-sm text-mist transition-all placeholder:text-muted/50 focus:w-60 focus:border-gold/60 focus:outline-none focus:ring-2 focus:ring-gold/20"
            />
          </form>

          <div className="relative" ref={notificationsRef}>
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((open) => !open);
                setProfileOpen(false);
              }}
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              className="focus-ring relative rounded-lg border border-line/30 p-2 text-mist transition hover:border-line/60 hover:text-white"
            >
              <Bell className="h-[18px] w-[18px]" />
              {notifications.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-navy-950 bg-gold px-1 text-[9px] font-bold leading-none text-navy-950">
                  {notifications.length}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 animate-fade-in overflow-hidden rounded-xl border border-line/40 bg-navy-900 shadow-2xl">
                <div className="flex items-center justify-between border-b border-line/20 px-4 py-3">
                  <p className="text-sm font-semibold text-white">Notifications</p>
                  <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[11px] font-semibold text-gold-light">
                    {notifications.length} {notifications.length === 1 ? "item" : "items"}
                  </span>
                </div>
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-muted/70">
                    You're all caught up. No expiries or pending reviews.
                  </p>
                ) : (
                  <ul className="max-h-96 divide-y divide-line/15 overflow-y-auto">
                    {notifications.map(({ key, icon: Icon, title, detail, to }) => (
                      <li key={key}>
                        <Link
                          to={to}
                          onClick={() => setNotificationsOpen(false)}
                          className="flex gap-3 px-4 py-3 transition hover:bg-white/[0.03]"
                        >
                          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gold/25 bg-gold/10 text-gold">
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-mist">{title}</p>
                            <p className="mt-0.5 truncate text-xs text-muted">{detail}</p>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="border-t border-line/20 px-4 py-2.5 text-center text-[11px] text-muted/60">
                  Live workspace notifications
                </p>
              </div>
            )}
          </div>

          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((open) => !open);
                setNotificationsOpen(false);
              }}
              aria-expanded={profileOpen}
              aria-label="Open user menu"
              className="focus-ring flex items-center gap-2.5 rounded-lg border border-line/30 py-1.5 pl-1.5 pr-2 transition hover:border-line/60 sm:pr-3"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-md border border-gold/40 bg-gold/15 text-xs font-semibold text-gold-light">
                {getInitials(profile.fullName)}
              </span>
              <span className="hidden text-left xl:block">
                <span className="block text-xs font-semibold leading-4 text-mist">
                  {profile.fullName}
                </span>
                <span className="block text-[10px] leading-4 text-muted/70">
                  {profile.role}
                </span>
              </span>
              <ChevronDown
                className={cn(
                  "hidden h-4 w-4 text-muted transition-transform sm:block",
                  profileOpen && "rotate-180"
                )}
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-60 animate-fade-in overflow-hidden rounded-xl border border-line/40 bg-navy-900 shadow-2xl">
                <div className="border-b border-line/20 px-4 py-3">
                  <p className="text-sm font-semibold text-white">{profile.fullName}</p>
                  <p className="mt-0.5 truncate text-xs text-muted">{profile.email}</p>
                  <p className="mt-1.5 inline-flex rounded-full border border-gold/25 bg-gold/10 px-2 py-0.5 text-[10px] font-medium text-gold-light">
                    {profile.company}
                  </p>
                </div>
                <div className="p-1.5">
                  <Link
                    to="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-mist transition hover:bg-white/5 hover:text-white"
                  >
                    <SettingsIcon className="h-4 w-4 text-muted" />
                    Account settings
                  </Link>
                </div>
                <p className="border-t border-line/20 px-4 py-2.5 text-[11px] text-muted/60">
                  Local demo account
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
