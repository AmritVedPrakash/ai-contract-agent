import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Download,
  FileText,
  FileWarning,
  Info,
  Lightbulb,
  ListChecks,
  Loader2,
  RotateCcw,
  Save,
  ScanSearch,
  ShieldAlert,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import Button from "../components/common/Button.jsx";
import { Select } from "../components/common/Input.jsx";
import RiskIndicator, { riskMeta } from "../components/contracts/RiskIndicator.jsx";
import { useContracts } from "../hooks/useContracts.js";
import { CONTRACT_TYPES, createMockReview } from "../data/mockContracts.js";
import {
  cn,
  formatDateTime,
  formatFileSize,
  triggerDownload,
  validateFile,
} from "../utils/helpers.js";

const analysisSteps = [
  "Parsing document structure",
  "Checking clause coverage",
  "Scoring risk exposure",
  "Preparing recommendations",
];

const severityStyles = {
  High: "border-red-400/25 bg-red-400/10 text-red-300",
  Medium: "border-amber-400/25 bg-amber-400/10 text-amber-300",
  Low: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
};

function ResultCard({ title, description, icon: Icon, count, children }) {
  return (
    <section className="card p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold/25 bg-gold/10 text-gold">
          <Icon className="h-[18px] w-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-white">{title}</h3>
            {count != null && (
              <span className="rounded-full border border-line/30 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-muted">
                {count}
              </span>
            )}
          </div>
          {description && (
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              {description}
            </p>
          )}
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function ReviewContract() {
  const { getContract, attachReview } = useContracts();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const contractId = searchParams.get("contractId");
  const linkedContract = contractId ? getContract(contractId) : null;

  const [type, setType] = useState(linkedContract?.type || "Service Agreement");
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setType(linkedContract?.type || "Service Agreement");
    setSelectedFile(null);
    setFileError("");
    setResult(null);
    setSaved(false);
    setError("");
    setProgress(0);
    setStepIndex(0);
  }, [contractId]);

  useEffect(() => {
    if (!analyzing) return undefined;

    const startedAt = Date.now();
    const duration = 2400;
    const interval = window.setInterval(() => {
      const percentage = Math.min(
        100,
        Math.round(((Date.now() - startedAt) / duration) * 100)
      );
      setProgress(percentage);
      setStepIndex(Math.min(3, Math.floor(percentage / 25)));

      if (percentage >= 100) {
        window.clearInterval(interval);
        const baseReview =
          linkedContract?.review ||
          createMockReview(linkedContract?.type || type);
        setResult({
          ...baseReview,
          reviewedAt: new Date().toISOString(),
          documentName:
            selectedFile?.name ||
            linkedContract?.fileName ||
            "Uploaded document",
        });
        setAnalyzing(false);
      }
    }, 80);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analyzing]);

  function handleFiles(files) {
    const file = files?.[0];
    if (!file) return;
    const validationError = validateFile(file);
    if (validationError) {
      setFileError(validationError);
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setFileError("");
    setError("");
    setSelectedFile(file);
  }

  function clearFile() {
    setSelectedFile(null);
    setFileError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function startReview() {
    if (analyzing) return;
    if (!linkedContract && !selectedFile) {
      setError("Upload a contract document before running the review.");
      return;
    }
    setError("");
    setResult(null);
    setSaved(false);
    setProgress(0);
    setStepIndex(0);
    setAnalyzing(true);
  }

  function resetReview() {
    setResult(null);
    setSelectedFile(null);
    setFileError("");
    setError("");
    setProgress(0);
    setStepIndex(0);
    setSaved(false);
    if (linkedContract) navigate("/review", { replace: true });
  }

  function downloadReview() {
    if (!result) return;
    const { documentName, ...review } = result;
    const lines = [
      "CONTRACTAI — AI CONTRACT REVIEW (DEMO)",
      "=====================================",
      `Document:     ${documentName}`,
      `Overall risk: ${review.riskLevel} (${review.score}/100)`,
      `Reviewed at:  ${formatDateTime(review.reviewedAt)}`,
      "",
      "SUMMARY",
      "-------",
      review.summary,
      "",
      "KEY ISSUES",
      "----------",
      ...review.issues.map(
        (issue) => `• [${issue.severity}] ${issue.title}\n  ${issue.detail}`
      ),
      "",
      "MISSING CLAUSES",
      "---------------",
      ...review.missingClauses.map(
        (item) => `• ${item.clause}\n  ${item.why}`
      ),
      "",
      "IMPORTANT TERMS",
      "---------------",
      ...review.importantTerms.map((term) => `• ${term.label}: ${term.value}`),
      "",
      "SUGGESTED IMPROVEMENTS",
      "----------------------",
      ...review.improvements.map((item) => `• ${item}`),
      "",
      "-------------------------------------",
      "Demo output generated from mock data. No real AI analysis was performed.",
      "This is not legal advice.",
    ];

    const blob = new Blob([lines.join("\n")], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    triggerDownload(
      `${(linkedContract?.title || documentName || "contract")
        .replace(/[^a-z0-9]+/gi, "-")
        .toLowerCase()}-review.txt`,
      url
    );
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function saveReview() {
    if (!linkedContract || !result) return;
    const { documentName, ...review } = result;
    attachReview(linkedContract.id, review);
    setSaved(true);
  }

  const meta = result ? riskMeta[result.riskLevel] || riskMeta.Medium : null;
  const attachedName = selectedFile?.name;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-2xl font-semibold tracking-tight text-white">
            AI contract review
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/25 bg-gold/10 px-2.5 py-1 text-[11px] font-medium text-gold-light">
            <Sparkles className="h-3 w-3" />
            Mock AI
          </span>
        </div>
        <p className="mt-1 text-sm text-muted">
          Surface risk, missing clauses and suggested improvements before you sign.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[380px_1fr]">
        <section className="card p-5 sm:p-6 xl:sticky xl:top-20">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Contract document</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Upload a PDF or DOCX file to run a demo review.
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-line/40 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-muted">
              Demo
            </span>
          </div>

          {linkedContract ? (
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-3 rounded-lg border border-line/30 bg-navy-850 px-3.5 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold/25 bg-gold/10 text-gold">
                  <FileText className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-mist">
                    {linkedContract.fileName || "No document attached"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted/70">
                    {formatFileSize(linkedContract.fileSize)} ·{" "}
                    {linkedContract.type}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-muted">
                  {linkedContract.title}
                </span>
                <Link
                  to={`/contracts/${linkedContract.id}`}
                  className="focus-ring shrink-0 rounded font-medium text-gold-light transition hover:text-gold"
                >
                  View contract
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={(event) => {
                  event.preventDefault();
                  setDragging(false);
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragging(false);
                  handleFiles(event.dataTransfer.files);
                }}
                className={cn(
                  "focus-ring mt-4 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-5 py-7 text-center transition",
                  dragging
                    ? "border-gold bg-gold/[0.07]"
                    : "border-line/50 bg-navy-850/40 hover:border-gold/60 hover:bg-gold/[0.03]"
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="hidden"
                  onChange={(event) => handleFiles(event.target.files)}
                />
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/25 bg-gold/10 text-gold">
                  <UploadCloud className="h-5 w-5" />
                </span>
                <p className="mt-2.5 text-sm font-medium text-mist">
                  Drag and drop your document
                </p>
                <p className="mt-1 text-[11px] text-muted">PDF or DOCX · up to 2 MB</p>
                <span className="mt-2.5 text-xs font-semibold text-gold-light">
                  Browse files
                </span>
              </div>

              {fileError && (
                <p className="mt-2 text-xs text-red-300" role="alert">
                  {fileError}
                </p>
              )}

              {attachedName && (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-line/30 bg-navy-850 px-3.5 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold/25 bg-gold/10 text-gold">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm text-mist">{attachedName}</p>
                      <p className="mt-0.5 text-[11px] text-muted/70">
                        {formatFileSize(selectedFile.size)} · Ready for review
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={clearFile}
                    aria-label="Remove document"
                    className="focus-ring shrink-0 rounded-md p-1.5 text-muted transition hover:bg-white/5 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <Select
                label="Contract type"
                value={type}
                onChange={(event) => setType(event.target.value)}
                hint="Used to generate the demo review output."
                className="mt-4"
              >
                {CONTRACT_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </>
          )}

          {error && (
            <p className="mt-3 text-xs text-red-300" role="alert">
              {error}
            </p>
          )}

          <Button
            className="mt-4 w-full"
            onClick={startReview}
            disabled={analyzing || (!linkedContract && !selectedFile)}
          >
            <Sparkles
              className={cn("h-4 w-4", analyzing && "animate-pulse")}
            />
            {analyzing ? "Reviewing contract…" : "Review Contract"}
          </Button>

          <div className="mt-4 rounded-lg border border-gold/20 bg-gold/[0.04] p-3 text-[11px] leading-relaxed text-muted">
            <span className="font-semibold text-gold-light">Demo note:</span>{" "}
            reviews are generated from mock data stored in the app. No document is
            uploaded and no AI service is called.
          </div>
        </section>

        <div className="min-w-0">
          {analyzing ? (
            <div className="card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold/25 bg-gold/10 text-gold">
                  <Sparkles className="h-5 w-5 animate-pulse" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Analyzing contract
                  </p>
                  <p className="text-xs text-muted">
                    Running the demo review steps locally…
                  </p>
                </div>
                <span className="ml-auto text-lg font-semibold tabular-nums text-gold-light">
                  {progress}%
                </span>
              </div>

              <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/5">
                <div
                  className="h-full rounded-full bg-gold transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {analysisSteps.map((label, index) => {
                  const done = index < stepIndex;
                  const active = index === stepIndex;
                  return (
                    <li
                      key={label}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-xs transition",
                        done
                          ? "border-emerald-400/20 bg-emerald-400/[0.04] text-mist"
                          : active
                            ? "border-gold/40 bg-gold/[0.06] text-gold-light"
                            : "border-line/20 text-muted/60"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
                          done
                            ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                            : active
                              ? "border-gold/40 bg-gold/10 text-gold"
                              : "border-line/30 text-muted/60"
                        )}
                      >
                        {done ? (
                          <Check className="h-3 w-3" />
                        ) : active ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          index + 1
                        )}
                      </span>
                      {label}
                    </li>
                  );
                })}
              </ul>

              <p className="mt-5 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted/60">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Demo simulation — no document is uploaded and no AI service is
                called.
              </p>
            </div>
          ) : result ? (
            <div className="space-y-5">
              <section className="card overflow-hidden">
                <div className={cn("h-1 w-full", meta.bar)} />
                <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_220px] lg:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <RiskIndicator
                        level={result.riskLevel}
                        score={result.score}
                        showScore
                      />
                      <span className="inline-flex items-center gap-1 rounded-full border border-line/40 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-muted">
                        <Sparkles className="h-3 w-3" />
                        Demo output
                      </span>
                    </div>
                    <h2 className="mt-3 text-xl font-semibold tracking-tight text-white">
                      Overall risk: {result.riskLevel}
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                      {result.summary}
                    </p>
                    <p className="mt-3 text-[11px] text-muted/60">
                      {result.documentName} · Reviewed{" "}
                      {formatDateTime(result.reviewedAt)}
                    </p>
                  </div>

                  <div className="rounded-lg border border-line/25 bg-navy-850/60 p-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted">Risk score</span>
                      <span className={cn("font-semibold", meta.text)}>
                        {result.score}/100
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/5">
                      <div
                        className={cn("h-full rounded-full", meta.bar)}
                        style={{ width: `${result.score}%` }}
                      />
                    </div>
                    <div className="mt-2 flex justify-between text-[10px] text-muted/60">
                      <span>Low</span>
                      <span>High</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-line/20 pt-3 text-[11px]">
                      <span className="text-muted">Key issues</span>
                      <span className="font-semibold text-mist">
                        {result.issues.length}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px]">
                      <span className="text-muted">Missing clauses</span>
                      <span className="font-semibold text-mist">
                        {result.missingClauses.length}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-line/20 px-5 py-3.5 sm:px-6">
                  <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted/60">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    Mock analysis — not legal advice. Review with a qualified
                    professional before signing.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Button variant="subtle" size="sm" onClick={downloadReview}>
                      <Download className="h-3.5 w-3.5" />
                      Download review
                    </Button>
                    {linkedContract && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={saveReview}
                        disabled={saved}
                      >
                        {saved ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <Save className="h-3.5 w-3.5" />
                        )}
                        {saved ? "Saved to contract" : "Save to contract"}
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={resetReview}>
                      <RotateCcw className="h-3.5 w-3.5" />
                      Review another
                    </Button>
                  </div>
                </div>
              </section>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <ResultCard
                  icon={AlertTriangle}
                  title="Key issues"
                  description="Clauses that need attention before signature."
                  count={result.issues.length}
                >
                  <ul className="space-y-3">
                    {result.issues.map((issue) => (
                      <li
                        key={issue.title}
                        className="rounded-lg border border-line/20 bg-navy-850/50 p-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium text-mist">
                            {issue.title}
                          </p>
                          <span
                            className={cn(
                              "shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium",
                              severityStyles[issue.severity] ||
                                severityStyles.Medium
                            )}
                          >
                            {issue.severity}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted">
                          {issue.detail}
                        </p>
                      </li>
                    ))}
                  </ul>
                </ResultCard>

                <ResultCard
                  icon={FileWarning}
                  title="Missing clauses"
                  description="Standard protections not found in this document."
                  count={result.missingClauses.length}
                >
                  <ul className="space-y-3">
                    {result.missingClauses.map((item) => (
                      <li
                        key={item.clause}
                        className="flex gap-3 rounded-lg border border-line/20 bg-navy-850/50 p-3.5"
                      >
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-red-400/20 bg-red-400/5 text-red-300/80">
                          <FileWarning className="h-3.5 w-3.5" />
                        </span>
                        <div>
                          <p className="text-sm font-medium text-mist">
                            {item.clause}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-muted">
                            {item.why}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </ResultCard>

                <ResultCard
                  icon={ListChecks}
                  title="Important terms"
                  description="Commercial terms extracted for quick reference."
                >
                  <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {result.importantTerms.map((term) => (
                      <div
                        key={term.label}
                        className="rounded-lg border border-line/20 bg-navy-850/50 p-3"
                      >
                        <dt className="text-[10px] font-medium uppercase tracking-wide text-muted/60">
                          {term.label}
                        </dt>
                        <dd className="mt-1 text-sm text-mist">{term.value}</dd>
                      </div>
                    ))}
                  </dl>
                </ResultCard>

                <ResultCard
                  icon={Lightbulb}
                  title="Suggested improvements"
                  description="Practical drafting changes to reduce exposure."
                  count={result.improvements.length}
                >
                  <ol className="space-y-3">
                    {result.improvements.map((item, index) => (
                      <li key={item} className="flex gap-3">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-[10px] font-semibold text-gold-light">
                          {index + 1}
                        </span>
                        <p className="text-sm leading-relaxed text-mist">{item}</p>
                      </li>
                    ))}
                  </ol>
                </ResultCard>
              </div>
            </div>
          ) : (
            <div className="card flex min-h-[460px] flex-col items-center justify-center px-6 py-12 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/25 bg-gold/10 text-gold">
                <ScanSearch className="h-7 w-7" />
              </span>
              <h2 className="mt-4 text-lg font-semibold text-white">
                Review results will appear here
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
                Upload a PDF or DOCX document and run the demo review to see an
                overall risk level, key issues, missing clauses, important terms
                and suggested improvements.
              </p>

              <div className="mt-6 grid w-full max-w-lg grid-cols-1 gap-2 text-left sm:grid-cols-2">
                {[
                  { icon: ShieldAlert, label: "Overall risk level" },
                  { icon: AlertTriangle, label: "Key issues" },
                  { icon: FileWarning, label: "Missing clauses" },
                  { icon: Lightbulb, label: "Suggested improvements" },
                ].map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-2.5 rounded-lg border border-line/20 bg-navy-850/40 px-3 py-2.5 text-xs text-muted"
                  >
                    <Icon className="h-4 w-4 text-gold/80" />
                    {label}
                  </div>
                ))}
              </div>

              <p className="mt-6 text-[11px] text-muted/60">
                Results are generated from mock data, not a real AI model.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
