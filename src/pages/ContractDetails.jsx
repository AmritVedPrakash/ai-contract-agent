import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  CalendarPlus,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  FileX2,
  History,
  Info,
  Pencil,
  RotateCcw,
  Send,
  Sparkles,
  Timer,
  Trash2,
  X,
} from "lucide-react";
import Button from "../components/common/Button.jsx";
import Modal from "../components/common/Modal.jsx";
import StatusBadge from "../components/common/StatusBadge.jsx";
import RiskIndicator from "../components/contracts/RiskIndicator.jsx";
import ContractLogo from "../components/contracts/ContractLogo.jsx";
import { useContracts } from "../hooks/useContracts.js";
import {
  MAX_CONTRACT_DATE,
  addMonthsISO,
  cn,
  daysUntil,
  downloadContract,
  formatDate,
  formatDateTime,
  formatFileSize,
  formatMoney,
  isValidISODate,
  todayISO,
  truncate,
} from "../utils/helpers.js";

const statusHelp = {
  Draft: "This contract is saved but has not been submitted for review.",
  "Under Review": "This contract is currently being reviewed by your team.",
  Approved: "This contract has been approved and is ready for signature.",
  Rejected:
    "This contract was rejected. Edit it or reopen the review when it is ready.",
  Expired: "This contract has passed its expiry date and is no longer active.",
};

export default function ContractDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { getContract, deleteContract, updateContract, renewContract, duplicateContract } =
    useContracts();
  const contract = getContract(id);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [decision, setDecision] = useState(null);
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [renewOpen, setRenewOpen] = useState(false);
  const [renewChoice, setRenewChoice] = useState("12m");
  const [renewCustom, setRenewCustom] = useState("");
  const [renewNote, setRenewNote] = useState("");

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  if (!contract) {
    return (
      <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold/25 bg-gold/10 text-gold">
          <FileX2 className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-base font-semibold text-white">
          Contract not found
        </h2>
        <p className="mt-1 max-w-sm text-sm text-muted">
          This contract may have been deleted, or the link is incorrect.
        </p>
        <Link
          to="/contracts"
          className="focus-ring mt-5 inline-flex h-10 items-center gap-2 rounded-lg border border-line/60 px-4 text-sm font-semibold text-gold-light transition hover:border-gold hover:bg-gold/10"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to contracts
        </Link>
      </div>
    );
  }

  const review = contract.review;
  const remaining = daysUntil(contract.expiryDate);

  const expiry =
    remaining === null
      ? null
      : remaining < 0
        ? {
            label: "Expired",
            detail: `Expired ${Math.abs(remaining)} days ago`,
            className: "border-red-400/25 bg-red-400/10 text-red-300",
          }
        : remaining === 0
          ? {
              label: "Expires today",
              detail: "Renew or close the agreement",
              className: "border-amber-400/25 bg-amber-400/10 text-amber-300",
            }
          : remaining <= 60
            ? {
                label: "Expiring soon",
                detail: `${remaining} days remaining`,
                className: "border-amber-400/25 bg-amber-400/10 text-amber-300",
              }
            : {
                label: "Active",
                detail: `${remaining} days remaining`,
                className: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
              };

  function handleDownload() {
    downloadContract(contract);
    setNotice("Download started. Mock export generated if no file is stored.");
  }

  function confirmDelete() {
    deleteContract(contract.id);
    navigate("/contracts", {
      state: {
        notice: `"${truncate(contract.title, 48)}" was deleted.`,
      },
    });
  }

  function confirmDecision() {
    if (!decision) return;
    updateContract(contract.id, { status: decision });
    setNotice(
      decision === "Approved"
        ? "Contract approved successfully."
        : "Contract rejected. You can edit it or reopen the review."
    );
    setDecision(null);
  }

  function submitForReview() {
    updateContract(contract.id, { status: "Under Review" });
    setNotice("Contract submitted for review.");
  }

  function reopenReview() {
    updateContract(contract.id, { status: "Under Review" });
    setNotice("Review reopened. The contract is under review again.");
  }

  function renewalBaseDate() {
    const today = todayISO();
    return contract.expiryDate && contract.expiryDate > today
      ? contract.expiryDate
      : today;
  }

  function computedRenewalDate() {
    if (renewChoice === "custom") return renewCustom;
    const months = { "6m": 6, "12m": 12, "24m": 24, "36m": 36 }[renewChoice] || 12;
    const next = addMonthsISO(renewalBaseDate(), months);
    return next > MAX_CONTRACT_DATE ? MAX_CONTRACT_DATE : next;
  }

  function confirmRenewal() {
    const newExpiry = computedRenewalDate();
    if (!isValidISODate(newExpiry)) return;
    if (contract.expiryDate && newExpiry <= contract.expiryDate) return;
    if (newExpiry > MAX_CONTRACT_DATE) return;
    renewContract(contract.id, { newExpiry, note: renewNote });
    setRenewOpen(false);
    setRenewNote("");
    setNotice(`Contract renewed. New expiry date: ${formatDate(newExpiry)}.`);
  }

  function handleDuplicate() {
    const created = duplicateContract(contract.id);
    if (!created) return;
    navigate(`/contracts/${created.id}`, {
      state: { notice: `Draft copy "${truncate(created.title, 48)}" created.` },
    });
  }

  const parties = [
    { label: "First party", name: contract.firstParty },
    { label: "Second party", name: contract.secondParty },
  ];

  return (
    <div className="space-y-5">
      <div>
        <Link
          to="/contracts"
          className="focus-ring inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-muted transition hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to contracts
        </Link>

        {notice && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="flex-1">{notice}</p>
            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label="Dismiss message"
              className="focus-ring rounded p-0.5 text-emerald-200/70 transition hover:text-emerald-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <ContractLogo contract={contract} size="lg" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={contract.status} />
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line/30 bg-white/5 px-2.5 py-1 text-xs text-muted">
                  <FileText className="h-3 w-3" />
                  {contract.type}
                </span>
                {contract.value !== null && contract.value !== undefined && contract.value !== "" && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/25 bg-gold/10 px-2.5 py-1 text-xs font-semibold text-gold-light">
                    {formatMoney(contract.value, contract.currency)}
                  </span>
                )}
              </div>
              <h2 className="mt-2.5 max-w-3xl text-2xl font-semibold tracking-tight text-white sm:text-[28px]">
                {contract.title}
              </h2>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
                <Building2 className="h-4 w-4 shrink-0 text-muted/70" />
                <span>{contract.firstParty}</span>
                <span className="text-muted/40">→</span>
                <span>{contract.secondParty}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="subtle"
              onClick={() => navigate(`/create/${contract.id}`)}
            >
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate(`/review?contractId=${contract.id}`)}
            >
              <Sparkles className="h-4 w-4" />
              Review with AI
            </Button>
            <Button variant="subtle" onClick={handleDuplicate}>
              <Copy className="h-4 w-4" />
              Duplicate
            </Button>
            <Button variant="subtle" onClick={handleDownload}>
              <Download className="h-4 w-4" />
              Download
            </Button>
            <Button
              variant="danger"
              className="px-3"
              aria-label="Delete contract"
              title="Delete contract"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <section className="card p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm font-semibold text-white">
                Contract information
              </h3>
              <span className="text-[11px] text-muted/50">ID {contract.id}</span>
            </div>

            <div className="mt-4">
              <h4 className="text-[10px] font-medium uppercase tracking-wide text-muted/60">
                Description
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-mist">
                {contract.description || "No description provided."}
              </p>

              <h4 className="mt-5 text-[10px] font-medium uppercase tracking-wide text-muted/60">
                Key terms and conditions
              </h4>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-mist">
                {contract.keyTerms || "No key terms have been added."}
              </p>
            </div>

            <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-line/20 pt-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-[10px] uppercase tracking-wide text-muted/60">
                  Contract type
                </dt>
                <dd className="mt-1 text-sm text-mist">{contract.type}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wide text-muted/60">
                  Contract value
                </dt>
                <dd className="mt-1 text-sm text-mist">
                  {formatMoney(contract.value, contract.currency)}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wide text-muted/60">
                  Created
                </dt>
                <dd className="mt-1 text-sm text-mist">
                  {formatDate(contract.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wide text-muted/60">
                  Last updated
                </dt>
                <dd className="mt-1 text-sm text-mist">
                  {formatDate(contract.updatedAt)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="card p-5 sm:p-6">
            <h3 className="text-sm font-semibold text-white">Parties</h3>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {parties.map((party) => (
                <div
                  key={party.label}
                  className="rounded-lg border border-line/25 bg-navy-850/50 p-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold/25 bg-gold/10 text-gold">
                      <Building2 className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-medium uppercase tracking-wide text-muted/60">
                        {party.label}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-medium text-mist">
                        {party.name}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-[11px] text-muted/60">
                    Party to this agreement
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/20 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <FileText className="h-4 w-4 text-gold" />
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Contract document
                  </h3>
                  <p className="mt-0.5 text-xs text-muted">UI preview placeholder</p>
                </div>
              </div>
              <Button variant="subtle" size="sm" onClick={handleDownload}>
                <Download className="h-3.5 w-3.5" />
                Download
              </Button>
            </div>

            <div className="p-5">
              <div className="rounded-lg border border-line/25 bg-navy-950 p-4 sm:p-6">
                <div className="mx-auto max-w-md rounded-md bg-[#F4F5F6] p-5 shadow-[0_12px_30px_rgba(0,0,0,0.35)] sm:p-7">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="h-2 w-24 rounded bg-[#07111B]/80" />
                      <div className="mt-1.5 h-1.5 w-16 rounded bg-[#07111B]/20" />
                    </div>
                    <div className="flex h-8 w-8 items-center justify-center rounded bg-[#D69A2B]/20">
                      <FileText className="h-4 w-4 text-[#8E6222]" />
                    </div>
                  </div>

                  <div className="mt-5 space-y-2">
                    <div className="h-1.5 w-full rounded bg-[#07111B]/15" />
                    <div className="h-1.5 w-[94%] rounded bg-[#07111B]/15" />
                    <div className="h-1.5 w-[88%] rounded bg-[#07111B]/15" />
                  </div>

                  <div className="mt-5 space-y-2">
                    <div className="h-1.5 w-full rounded bg-[#07111B]/10" />
                    <div className="h-1.5 w-[90%] rounded bg-[#07111B]/10" />
                    <div className="h-1.5 w-[96%] rounded bg-[#07111B]/10" />
                    <div className="h-1.5 w-[72%] rounded bg-[#07111B]/10" />
                  </div>

                  <div className="mt-6 flex items-end justify-between">
                    <div>
                      <div className="h-px w-20 bg-[#07111B]/30" />
                      <div className="mt-1.5 h-1.5 w-14 rounded bg-[#07111B]/20" />
                    </div>
                    <div className="rounded border border-[#D69A2B]/50 px-2 py-1 text-[8px] font-semibold uppercase tracking-wider text-[#8E6222]">
                      ContractAI
                    </div>
                  </div>

                  <p className="mt-5 text-center text-[9px] uppercase tracking-[0.14em] text-[#07111B]/40">
                    Document preview placeholder
                  </p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-2 text-muted">
                  <FileText className="h-3.5 w-3.5" />
                  {contract.fileName || "No document attached"}
                </span>
                {contract.fileSize ? (
                  <span className="text-muted/60">
                    {formatFileSize(contract.fileSize)}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted/60">
                The preview is a visual placeholder. Download exports the uploaded
                file, or a mock text copy if none is stored.
              </p>
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/25 bg-gold/10 text-gold">
                  <Sparkles className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    AI review summary
                  </h3>
                  <p className="mt-0.5 text-xs text-muted">
                    Mock analysis — demo only
                  </p>
                </div>
              </div>
              {review && (
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/review?contractId=${contract.id}`)
                  }
                  className="focus-ring inline-flex items-center gap-1.5 rounded-md text-xs font-semibold text-gold-light transition hover:text-gold"
                >
                  Full review
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {review ? (
              <div className="mt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <RiskIndicator
                    level={review.riskLevel}
                    score={review.score}
                    showScore
                  />
                  <span className="text-[11px] text-muted/60">
                    Reviewed {formatDateTime(review.reviewedAt)}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-mist">
                  {review.summary}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-line/25 bg-navy-850/50 p-3.5">
                    <p className="text-[10px] font-medium uppercase tracking-wide text-muted/60">
                      Top issues
                    </p>
                    <ul className="mt-2 space-y-1.5">
                      {review.issues.slice(0, 3).map((issue) => (
                        <li
                          key={issue.title}
                          className="flex items-start gap-2 text-xs leading-relaxed text-mist"
                        >
                          <span
                            className={cn(
                              "mt-1 h-1.5 w-1.5 shrink-0 rounded-full",
                              issue.severity === "High"
                                ? "bg-red-400"
                                : issue.severity === "Medium"
                                  ? "bg-amber-400"
                                  : "bg-emerald-400"
                            )}
                          />
                          {issue.title}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-lg border border-line/25 bg-navy-850/50 p-3.5">
                    <p className="text-[10px] font-medium uppercase tracking-wide text-muted/60">
                      Missing clauses
                    </p>
                    <ul className="mt-2 space-y-1.5">
                      {review.missingClauses.slice(0, 3).map((item) => (
                        <li
                          key={item.clause}
                          className="flex items-start gap-2 text-xs leading-relaxed text-mist"
                        >
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400/70" />
                          {item.clause}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-2 text-[11px] text-muted/60">
                      {review.missingClauses.length} gaps identified
                    </p>
                  </div>
                </div>

                <p className="mt-4 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted/60">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Demo output generated from mock data. Not legal advice.
                </p>
              </div>
            ) : (
              <div className="mt-4 flex flex-col items-start gap-3 rounded-lg border border-dashed border-line/40 bg-navy-850/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-mist">
                    No AI review yet
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Run a demo review to surface risk and missing clauses.
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    navigate(`/review?contractId=${contract.id}`)
                  }
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Review with AI
                </Button>
              </div>
            )}
          </section>
        </div>

        <div className="space-y-5">
          <section className="card p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <CalendarDays className="h-4 w-4 text-gold" />
              Contract dates
            </h3>

            <dl className="mt-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-muted">Effective date</dt>
                <dd className="text-sm text-mist">
                  {formatDate(contract.effectiveDate)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-muted">Expiry date</dt>
                <dd className="text-sm text-mist">
                  {formatDate(contract.expiryDate)}
                </dd>
              </div>
            </dl>

            {expiry && (
              <div
                className={cn(
                  "mt-4 flex items-center gap-2.5 rounded-lg border px-3.5 py-3",
                  expiry.className
                )}
              >
                <Timer className="h-4 w-4 shrink-0" />
                <div>
                  <p className="text-xs font-semibold">{expiry.label}</p>
                  <p className="mt-0.5 text-[11px] opacity-80">
                    {expiry.detail}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-4 space-y-2 border-t border-line/20 pt-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">Created</span>
                <span className="text-mist">{formatDate(contract.createdAt)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">Last updated</span>
                <span className="text-mist">{formatDate(contract.updatedAt)}</span>
              </div>
            </div>
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <CalendarPlus className="h-4 w-4 text-gold" />
                Renewal
              </h3>
              {(contract.renewals || []).length > 0 && (
                <span className="rounded-full border border-line/30 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-muted">
                  {contract.renewals.length} renewed
                </span>
              )}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Extend the expiry date. Contracts are supported through 31 Dec 2030.
              Current expiry: {formatDate(contract.expiryDate)}.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-3 w-full"
              onClick={() => setRenewOpen(true)}
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              Renew / extend
            </Button>

            {(contract.renewals || []).length > 0 && (
              <div className="mt-4 border-t border-line/20 pt-3">
                <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-muted/60">
                  <History className="h-3 w-3" />
                  Renewal history
                </p>
                <ul className="mt-2 space-y-2">
                  {contract.renewals.slice(0, 4).map((entry, index) => (
                    <li key={`${entry.renewedAt}-${index}`} className="text-[11px] leading-relaxed text-muted">
                      <span className="text-mist">{formatDate(entry.previousExpiry)} → {formatDate(entry.newExpiry)}</span>
                      <span className="block text-muted/60">
                        {formatDateTime(entry.renewedAt)}
                        {entry.note ? ` · ${entry.note}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                <BadgeCheck className="h-4 w-4 text-gold" />
                Contract status
              </h3>
              <StatusBadge status={contract.status} size="sm" />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              {statusHelp[contract.status]}
            </p>

            {contract.status === "Under Review" && (
              <div className="mt-4 border-t border-line/20 pt-4">
                <p className="text-xs font-medium text-mist">Review decision</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">
                  Approve the agreement or reject it to request changes.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => setDecision("Approved")}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDecision("Rejected")}
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </Button>
                </div>
              </div>
            )}

            {contract.status === "Draft" && (
              <div className="mt-4 border-t border-line/20 pt-4">
                <p className="text-xs font-medium text-mist">Ready to review?</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">
                  Submit this draft to move it into the review queue.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-3 w-full"
                  onClick={submitForReview}
                >
                  <Send className="h-3.5 w-3.5" />
                  Submit for review
                </Button>
              </div>
            )}

            {contract.status === "Rejected" && (
              <div className="mt-4 border-t border-line/20 pt-4">
                <p className="text-xs font-medium text-mist">Rejected contract</p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted">
                  Update the contract, then reopen the review when it is ready.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-3 w-full"
                  onClick={reopenReview}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reopen review
                </Button>
              </div>
            )}

            <p className="mt-4 border-t border-line/20 pt-3 text-[11px] leading-relaxed text-muted/60">
              Decisions are saved locally with this demo contract record.
            </p>
          </section>
        </div>
      </div>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete contract?"
        description="The contract and any saved review will be removed from this workspace."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete}>
              <Trash2 className="h-4 w-4" />
              Delete contract
            </Button>
          </>
        }
      >
        <div className="rounded-lg border border-line/25 bg-navy-850/60 px-3.5 py-3">
          <p className="text-sm font-medium text-mist">{contract.title}</p>
          <p className="mt-0.5 text-xs text-muted">
            {contract.type} · {contract.firstParty} / {contract.secondParty}
          </p>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          This action cannot be undone. Uploaded documents stored in this browser
          will also be removed.
        </p>
      </Modal>

      <Modal
        open={Boolean(decision)}
        onClose={() => setDecision(null)}
        title={
          decision === "Approved" ? "Approve contract?" : "Reject contract?"
        }
        description={
          decision === "Approved"
            ? "This will mark the contract as approved in your workspace."
            : "This will mark the contract as rejected and remove it from the review queue."
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setDecision(null)}>
              Cancel
            </Button>
            <Button
              variant={decision === "Approved" ? "success" : "danger"}
              onClick={confirmDecision}
            >
              {decision === "Approved" ? (
                <Check className="h-4 w-4" />
              ) : (
                <X className="h-4 w-4" />
              )}
              {decision === "Approved" ? "Approve contract" : "Reject contract"}
            </Button>
          </>
        }
      >
        <div className="rounded-lg border border-line/25 bg-navy-850/60 px-3.5 py-3">
          <p className="text-sm font-medium text-mist">{contract.title}</p>
          <p className="mt-0.5 text-xs text-muted">
            {contract.type} · {contract.firstParty} / {contract.secondParty}
          </p>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          {decision === "Approved"
            ? "You can still edit the contract or reopen a review later."
            : "You can edit the contract and reopen the review from the status card."}
        </p>
      </Modal>

      <Modal
        open={renewOpen}
        onClose={() => setRenewOpen(false)}
        title="Renew contract"
        description={`Extend expiry. Maximum supported date is 31 Dec 2030. Current expiry: ${formatDate(contract.expiryDate)}.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setRenewOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="success"
              onClick={confirmRenewal}
              disabled={
                !isValidISODate(computedRenewalDate()) ||
                (contract.expiryDate && computedRenewalDate() <= contract.expiryDate) ||
                computedRenewalDate() > MAX_CONTRACT_DATE
              }
            >
              <CalendarPlus className="h-4 w-4" />
              Renew contract
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <p className="text-xs font-medium text-mist">Renewal period</p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { key: "6m", label: "+6 months" },
                { key: "12m", label: "+1 year" },
                { key: "24m", label: "+2 years" },
                { key: "36m", label: "+3 years" },
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setRenewChoice(option.key)}
                  className={cn(
                    "focus-ring rounded-lg border px-3 py-2 text-xs font-semibold transition",
                    renewChoice === option.key
                      ? "border-gold bg-gold/10 text-gold-light"
                      : "border-line/40 text-muted hover:border-gold/50 hover:text-white"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setRenewChoice("custom")}
              className={cn(
                "focus-ring mt-2 rounded-lg border px-3 py-2 text-xs font-semibold transition",
                renewChoice === "custom"
                  ? "border-gold bg-gold/10 text-gold-light"
                  : "border-line/40 text-muted hover:border-gold/50 hover:text-white"
              )}
            >
              Custom date
            </button>
          </div>

          {renewChoice === "custom" && (
            <div>
              <label htmlFor="renew-custom" className="mb-1.5 block text-xs font-medium text-mist">
                New expiry date
              </label>
              <input
                id="renew-custom"
                type="date"
                value={renewCustom}
                min={contract.expiryDate || undefined}
                max={MAX_CONTRACT_DATE}
                onChange={(event) => setRenewCustom(event.target.value)}
                className="h-10 w-full rounded-lg border border-line/40 bg-navy-850/70 px-3.5 text-sm text-mist transition focus:border-gold/70 focus:outline-none focus:ring-2 focus:ring-gold/20"
              />
            </div>
          )}

          <div className="rounded-lg border border-line/25 bg-navy-850/60 px-3.5 py-3 text-xs text-muted">
            New expiry date:{" "}
            <span className="font-semibold text-gold-light">
              {isValidISODate(computedRenewalDate())
                ? formatDate(computedRenewalDate())
                : "—"}
            </span>
          </div>

          <div>
            <label htmlFor="renew-note" className="mb-1.5 block text-xs font-medium text-mist">
              Note (optional)
            </label>
            <input
              id="renew-note"
              type="text"
              value={renewNote}
              onChange={(event) => setRenewNote(event.target.value)}
              placeholder="e.g. Renewed for 2030 horizon"
              className="h-10 w-full rounded-lg border border-line/40 bg-navy-850/70 px-3.5 text-sm text-mist transition placeholder:text-muted/50 focus:border-gold/70 focus:outline-none focus:ring-2 focus:ring-gold/20"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
