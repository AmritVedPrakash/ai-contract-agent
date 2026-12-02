import { useEffect, useState } from "react";
import {
  Bell,
  CheckCircle2,
  Database,
  FileJson,
  FileSpreadsheet,
  Info,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Upload,
  User,
} from "lucide-react";
import Button from "../components/common/Button.jsx";
import Input from "../components/common/Input.jsx";
import Modal from "../components/common/Modal.jsx";
import { useContracts } from "../hooks/useContracts.js";
import { defaultSettings } from "../data/mockContracts.js";
import { buildContractsCsv, cn, downloadText, uid } from "../utils/helpers.js";

const SETTINGS_KEY = "contractai.settings.v1";

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings;
    const parsed = JSON.parse(raw);
    return {
      ...defaultSettings,
      ...parsed,
      notifications: {
        ...defaultSettings.notifications,
        ...(parsed.notifications || {}),
      },
    };
  } catch {
    return defaultSettings;
  }
}

const notificationOptions = [
  {
    key: "reviewComplete",
    label: "AI review complete",
    description: "Get notified when a demo review finishes.",
  },
  {
    key: "expiryReminder",
    label: "Contract expiry reminders",
    description: "Alerts for agreements expiring within 60 days.",
  },
  {
    key: "weeklyDigest",
    label: "Weekly contract digest",
    description: "A summary of contract activity every Monday.",
  },
  {
    key: "productUpdates",
    label: "Product updates",
    description: "Occasional notes about new ContractAI features.",
  },
];

function Toggle({ checked, onChange, label, description }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="focus-ring flex w-full items-start justify-between gap-4 rounded-md py-3 text-left"
    >
      <span>
        <span className="block text-sm text-mist">{label}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted">
          {description}
        </span>
      </span>
      <span
        className={cn(
          "relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors",
          checked ? "bg-gold" : "bg-white/10"
        )}
      >
        <span
          className={cn(
            "absolute h-4 w-4 rounded-full bg-navy-950 shadow transition-all",
            checked ? "left-[18px]" : "left-0.5"
          )}
        />
      </span>
    </button>
  );
}

export default function Settings() {
  const { contracts, resetContracts, replaceContracts } = useContracts();
  const [settings, setSettings] = useState(loadSettings);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [backupDone, setBackupDone] = useState("");
  const [importOpen, setImportOpen] = useState(false);
  const [importCandidate, setImportCandidate] = useState(null);
  const [importError, setImportError] = useState("");

  useEffect(() => {
    if (!saved) return undefined;
    const timer = setTimeout(() => setSaved(false), 3000);
    return () => clearTimeout(timer);
  }, [saved]);

  useEffect(() => {
    if (!resetDone) return undefined;
    const timer = setTimeout(() => setResetDone(false), 4000);
    return () => clearTimeout(timer);
  }, [resetDone]);

  useEffect(() => {
    if (!backupDone) return undefined;
    const timer = setTimeout(() => setBackupDone(""), 4000);
    return () => clearTimeout(timer);
  }, [backupDone]);

  function exportBackup() {
    const payload = {
      app: "ContractAI",
      version: 1,
      exportedAt: new Date().toISOString(),
      contracts,
    };
    downloadText(
      `contractai-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      "application/json"
    );
    setBackupDone("Backup exported.");
  }

  function exportCsv() {
    downloadText(
      `contractai-contracts-${new Date().toISOString().slice(0, 10)}.csv`,
      buildContractsCsv(contracts),
      "text/csv;charset=utf-8"
    );
    setBackupDone("CSV exported.");
  }

  async function handleImportFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setImportError("");
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : parsed?.contracts;
      if (!Array.isArray(list)) {
        throw new Error("This file does not contain a contracts list.");
      }
      const sanitized = list.map((contract) => ({
        ...contract,
        id: contract.id || uid("c"),
        renewals: Array.isArray(contract.renewals) ? contract.renewals : [],
      }));
      setImportCandidate(sanitized);
      setImportOpen(true);
    } catch (error) {
      setImportError(error?.message || "Could not read this backup file.");
    }
  }

  function confirmImport() {
    if (!importCandidate) return;
    replaceContracts(importCandidate);
    setImportCandidate(null);
    setImportOpen(false);
    setBackupDone("Backup imported.");
  }

  function persist(next) {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch {
      // Preferences are non-critical; the session still works.
    }
    window.dispatchEvent(new Event("contractai:settings"));
  }

  function updateField(field, value) {
    setSettings((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function handleProfileSave(event) {
    event.preventDefault();
    const nextErrors = {};

    if (!settings.fullName.trim()) nextErrors.fullName = "Full name is required.";
    if (!settings.email.trim()) nextErrors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!settings.company.trim()) nextErrors.company = "Company is required.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const next = {
      ...settings,
      fullName: settings.fullName.trim(),
      email: settings.email.trim(),
      company: settings.company.trim(),
      role: settings.role.trim(),
    };
    setSettings(next);
    persist(next);
    setSaved(true);
  }

  function toggleNotification(key) {
    const next = {
      ...settings,
      notifications: {
        ...settings.notifications,
        [key]: !settings.notifications[key],
      },
    };
    setSettings(next);
    persist(next);
  }

  function handleReset() {
    resetContracts();
    try {
      localStorage.removeItem(SETTINGS_KEY);
    } catch {
      // Ignore storage errors.
    }
    setSettings(defaultSettings);
    window.dispatchEvent(new Event("contractai:settings"));
    setResetOpen(false);
    setResetDone(true);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-white">
          Settings
        </h2>
        <p className="mt-1 text-sm text-muted">
          Manage your demo profile, notifications and local workspace data.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/25 bg-gold/10 text-gold">
                <User className="h-[18px] w-[18px]" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-white">Profile</h3>
                <p className="mt-0.5 text-xs text-muted">
                  Shown in the top navigation and on exported records.
                </p>
              </div>
            </div>

            <form
              onSubmit={handleProfileSave}
              noValidate
              className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              <Input
                label="Full name"
                required
                value={settings.fullName}
                onChange={(event) => updateField("fullName", event.target.value)}
                error={errors.fullName}
                autoComplete="name"
              />
              <Input
                label="Email address"
                type="email"
                required
                value={settings.email}
                onChange={(event) => updateField("email", event.target.value)}
                error={errors.email}
                autoComplete="email"
              />
              <Input
                label="Company"
                required
                value={settings.company}
                onChange={(event) => updateField("company", event.target.value)}
                error={errors.company}
                autoComplete="organization"
              />
              <Input
                label="Role"
                value={settings.role}
                onChange={(event) => updateField("role", event.target.value)}
                autoComplete="organization-title"
              />

              <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row sm:items-center sm:justify-end">
                {saved && (
                  <p className="flex items-center gap-1.5 text-xs text-emerald-300 sm:mr-2">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Profile saved.
                  </p>
                )}
                <Button type="submit">
                  <Save className="h-4 w-4" />
                  Save changes
                </Button>
              </div>
            </form>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/25 bg-gold/10 text-gold">
                <Bell className="h-[18px] w-[18px]" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-white">Notifications</h3>
                <p className="mt-0.5 text-xs text-muted">
                  Choose which demo notifications you would like to see.
                </p>
              </div>
            </div>

            <div className="mt-2 divide-y divide-line/15">
              {notificationOptions.map((option) => (
                <Toggle
                  key={option.key}
                  label={option.label}
                  description={option.description}
                  checked={Boolean(settings.notifications[option.key])}
                  onChange={() => toggleNotification(option.key)}
                />
              ))}
            </div>

            <p className="mt-2 text-[11px] text-muted/60">
              Preferences save automatically to this browser.
            </p>
          </section>
        </div>

        <div className="space-y-5">
          <section className="card p-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/25 bg-gold/10 text-gold">
                <Database className="h-[18px] w-[18px]" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-white">Demo data</h3>
                <p className="mt-0.5 text-xs text-muted">Local workspace</p>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-muted">
              Contracts, uploaded documents and preferences are stored in your
              browser using localStorage. Resetting restores the original sample
              contracts and default profile.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-2">
              <Button variant="subtle" className="w-full" onClick={exportBackup}>
                <FileJson className="h-4 w-4" />
                Export backup (JSON)
              </Button>
              <Button variant="subtle" className="w-full" onClick={exportCsv}>
                <FileSpreadsheet className="h-4 w-4" />
                Export contracts (CSV)
              </Button>
              <Button
                variant="subtle"
                className="w-full"
                onClick={() => document.getElementById("contract-import")?.click()}
              >
                <Upload className="h-4 w-4" />
                Import backup (JSON)
              </Button>
              <input
                id="contract-import"
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={handleImportFile}
              />
            </div>

            {backupDone && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {backupDone}
              </p>
            )}
            {importError && (
              <p className="mt-2 text-xs text-red-300" role="alert">
                {importError}
              </p>
            )}

            <Button
              variant="subtle"
              className="mt-4 w-full"
              onClick={() => setResetOpen(true)}
            >
              <RotateCcw className="h-4 w-4" />
              Reset demo data
            </Button>

            {resetDone && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Demo data restored.
              </p>
            )}
          </section>

          <section className="card p-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Info className="h-4 w-4 text-gold" />
              About this demo
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-muted">
              <li className="flex gap-2">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold/80" />
                Frontend only — no backend or database.
              </li>
              <li className="flex gap-2">
                <Database className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold/80" />
                Records persist in your browser.
              </li>
              <li className="flex gap-2">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold/80" />
                AI reviews use mock data, not a real model.
              </li>
            </ul>
            <p className="mt-4 border-t border-line/20 pt-3 text-[11px] text-muted/60">
              ContractAI v1.0 · Demo build
            </p>
          </section>
        </div>
      </div>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset demo data?"
        description="This restores the original sample contracts and clears your profile preferences."
        footer={
          <>
            <Button variant="ghost" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" />
              Reset workspace
            </Button>
          </>
        }
      >
        <ul className="space-y-2 text-xs leading-relaxed text-muted">
          <li className="flex gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold" />
            Contracts you created or edited will be replaced by the sample set.
          </li>
          <li className="flex gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold" />
            Uploaded files stored in localStorage will be removed.
          </li>
          <li className="flex gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-gold" />
            Profile and notification preferences return to their defaults.
          </li>
        </ul>
      </Modal>

      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import backup?"
        description="This replaces every contract in your workspace with the contracts from this backup file."
        footer={
          <>
            <Button variant="ghost" onClick={() => setImportOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmImport}>
              <Upload className="h-4 w-4" />
              Import &amp; replace
            </Button>
          </>
        }
      >
        <p className="text-sm text-mist">
          {importCandidate?.length || 0}{" "}
          {importCandidate?.length === 1 ? "contract" : "contracts"} will be restored.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          Current contracts will be replaced. This cannot be undone, but you can
          export a backup first.
        </p>
      </Modal>
    </div>
  );
}
