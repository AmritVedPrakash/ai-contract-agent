import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarClock,
  Clock3,
  FilePenLine,
  FilePlus2,
  Files,
  FolderOpen,
  Plus,
  ScanSearch,
  Wallet,
} from "lucide-react";
import ContractTable from "../components/contracts/ContractTable.jsx";
import { useContracts } from "../hooks/useContracts.js";
import { CONTRACT_STATUSES } from "../data/mockContracts.js";
import {
  cn,
  daysUntil,
  formatDate,
  formatMoney,
  totalValueByCurrency,
} from "../utils/helpers.js";

const statusBars = {
  Draft: { bar: "bg-slate-400", dot: "bg-slate-400" },
  "Under Review": { bar: "bg-amber-400", dot: "bg-amber-400" },
  Approved: { bar: "bg-emerald-400", dot: "bg-emerald-400" },
  Rejected: { bar: "bg-red-400", dot: "bg-red-400" },
  Expired: { bar: "bg-[#5F7180]", dot: "bg-[#5F7180]" },
};

const quickActions = [
  {
    to: "/create",
    label: "Create Contract",
    description: "Start a new agreement",
    icon: FilePlus2,
  },
  {
    to: "/review",
    label: "Review Contract",
    description: "Run a demo AI review",
    icon: ScanSearch,
  },
  {
    to: "/contracts",
    label: "View All Contracts",
    description: "Browse and manage records",
    icon: FolderOpen,
  },
];

export default function Dashboard() {
  const { contracts } = useContracts();

  const total = contracts.length;
  const drafts = contracts.filter((contract) => contract.status === "Draft").length;
  const pending = contracts.filter(
    (contract) => contract.status === "Under Review"
  ).length;
  const approved = contracts.filter(
    (contract) => contract.status === "Approved"
  ).length;
  const typeCount = new Set(contracts.map((contract) => contract.type)).size;

  const recent = [...contracts]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const share = (count) =>
    total ? `${Math.round((count / total) * 100)}% of all contracts` : "No contracts yet";

  const valueTotals = totalValueByCurrency(contracts);
  const valueEntries = Object.entries(valueTotals);
  const totalValueLabel = valueEntries.length
    ? valueEntries.map(([cur, sum]) => formatMoney(sum, cur)).join(" · ")
    : "—";

  const expiringList = contracts
    .map((contract) => ({ contract, remaining: daysUntil(contract.expiryDate) }))
    .filter(({ remaining }) => remaining !== null && remaining <= 60)
    .sort((a, b) => a.remaining - b.remaining)
    .slice(0, 5);

  const stats = [
    {
      label: "Total Contracts",
      value: total,
      note: `${typeCount} contract ${typeCount === 1 ? "type" : "types"}`,
      icon: Files,
      iconClass: "border-gold/25 bg-gold/10 text-gold",
    },
    {
      label: "Draft Contracts",
      value: drafts,
      note: share(drafts),
      icon: FilePenLine,
      iconClass: "border-slate-400/25 bg-slate-400/10 text-slate-300",
    },
    {
      label: "Pending Review",
      value: pending,
      note: share(pending),
      icon: Clock3,
      iconClass: "border-amber-400/25 bg-amber-400/10 text-amber-300",
    },
    {
      label: "Approved Contracts",
      value: approved,
      note: share(approved),
      icon: BadgeCheck,
      iconClass: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
    },
    {
      label: "Total Contract Value",
      value: totalValueLabel,
      note: valueEntries.length ? "contracted value" : "No values added yet",
      icon: Wallet,
      iconClass: "border-gold/25 bg-gold/10 text-gold",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-muted">
            {new Date().toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
            Contract overview
          </h2>
          <p className="mt-1 text-sm text-muted">
            Track the status of every agreement in your workspace.
          </p>
        </div>

        <Link
          to="/create"
          className="focus-ring inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg bg-gradient-to-r from-[#E0AA48] via-[#D99B2B] to-[#C98A24] px-4 text-sm font-semibold text-[#07111B] shadow-[0_6px_18px_rgba(214,154,43,0.16)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(214,154,43,0.28)] sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Create contract
        </Link>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map(({ label, value, note, icon: Icon, iconClass }) => (
          <div key={label} className="card card-hover p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-muted">{label}</p>
              <span
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg border",
                  iconClass
                )}
              >
                <Icon className="h-[18px] w-[18px]" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-white">
              {value}
            </p>
            <p className="mt-1 text-xs text-muted/70">{note}</p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <div className="card overflow-hidden xl:col-span-2">
          <div className="flex items-start justify-between gap-3 border-b border-line/20 px-5 py-4">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-white">Recent contracts</h3>
              <p className="mt-0.5 text-xs text-muted">
                Latest agreements added to the workspace.
              </p>
            </div>
            <Link
              to="/contracts"
              className="focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-md text-xs font-semibold text-gold-light transition hover:text-gold"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ContractTable contracts={recent} showActions={false} compact />
        </div>

        <div className="space-y-5">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-white">Quick actions</h3>
            <div className="mt-4 space-y-2">
              {quickActions.map(({ to, label, description, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="focus-ring group flex items-center gap-3 rounded-lg border border-line/25 bg-navy-850/60 p-3 transition hover:border-gold/50 hover:bg-gold/[0.04]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold/25 bg-gold/10 text-gold">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-mist transition group-hover:text-white">
                      {label}
                    </span>
                    <span className="block text-xs text-muted/70">
                      {description}
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted/70 transition group-hover:text-gold" />
                </Link>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-white">Status overview</h3>
              <span className="text-xs text-muted">{total} total</span>
            </div>
            <div className="mt-4 space-y-3">
              {CONTRACT_STATUSES.map((status) => {
                const count = contracts.filter(
                  (contract) => contract.status === status
                ).length;
                const percentage = total ? Math.round((count / total) * 100) : 0;
                const meta = statusBars[status];

                return (
                  <div key={status}>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-2 text-mist">
                        <span
                          className={cn("h-1.5 w-1.5 rounded-full", meta.dot)}
                          aria-hidden="true"
                        />
                        {status}
                      </span>
                      <span className="tabular-nums text-muted">{count}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/5">
                      <div
                        className={cn("h-full rounded-full", meta.bar)}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <CalendarClock className="h-4 w-4 text-gold" />
                Expiring soon &amp; renewals
              </h3>
              <span className="text-xs text-muted">{expiringList.length}</span>
            </div>
            {expiringList.length === 0 ? (
              <p className="mt-3 text-xs text-muted/70">
                No contracts expiring within 60 days. Nothing needs renewal yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {expiringList.map(({ contract, remaining }) => (
                  <li key={contract.id}>
                    <Link
                      to={`/contracts/${contract.id}`}
                      className="focus-ring group flex items-center justify-between gap-3 rounded-lg border border-line/25 bg-navy-850/60 px-3 py-2.5 transition hover:border-gold/50"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-mist transition group-hover:text-gold-light">
                          {contract.title}
                        </span>
                        <span className="block text-[11px] text-muted/70">
                          {formatDate(contract.expiryDate)}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                          remaining < 0
                            ? "border-red-400/25 bg-red-400/10 text-red-300"
                            : remaining === 0
                              ? "border-amber-400/25 bg-amber-400/10 text-amber-300"
                              : "border-amber-400/25 bg-amber-400/10 text-amber-300"
                        )}
                      >
                        {remaining < 0
                          ? `${Math.abs(remaining)}d ago`
                          : remaining === 0
                            ? "Today"
                            : `${remaining}d left`}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
