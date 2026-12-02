import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  FileText,
  ImagePlus,
  Paperclip,
  UploadCloud,
  X,
} from "lucide-react";
import Button from "../common/Button.jsx";
import Input, { Select, Textarea } from "../common/Input.jsx";
import { CONTRACT_TYPES, CURRENCIES } from "../../data/mockContracts.js";
import {
  ACCEPTED_LOGO_TYPES,
  MAX_CONTRACT_DATE,
  cn,
  formatFileSize,
  readFileAsDataURL,
  validateFile,
  validateLogoFile,
} from "../../utils/helpers.js";

const emptyValues = {
  title: "",
  type: "",
  firstParty: "",
  secondParty: "",
  effectiveDate: "",
  expiryDate: "",
  description: "",
  keyTerms: "",
  value: "",
  currency: "USD",
};

function valuesFromContract(contract) {
  if (!contract) return emptyValues;
  return {
    title: contract.title || "",
    type: contract.type || "",
    firstParty: contract.firstParty || "",
    secondParty: contract.secondParty || "",
    effectiveDate: contract.effectiveDate || "",
    expiryDate: contract.expiryDate || "",
    description: contract.description || "",
    keyTerms: contract.keyTerms || "",
    value: contract.value ?? "",
    currency: contract.currency || "USD",
  };
}

function validate(values) {
  const errors = {};

  if (!values.title.trim()) errors.title = "Contract title is required.";
  else if (values.title.trim().length < 3)
    errors.title = "Use at least 3 characters.";

  if (!values.type) errors.type = "Select a contract type.";
  if (!values.firstParty.trim())
    errors.firstParty = "First party name is required.";
  if (!values.secondParty.trim())
    errors.secondParty = "Second party name is required.";

  if (!values.effectiveDate) errors.effectiveDate = "Effective date is required.";
  else if (values.effectiveDate > MAX_CONTRACT_DATE)
    errors.effectiveDate = "Effective date cannot be later than 31 Dec 2030.";

  if (!values.expiryDate) errors.expiryDate = "Expiry date is required.";
  else if (values.effectiveDate && values.expiryDate <= values.effectiveDate) {
    errors.expiryDate = "Expiry date must be after the effective date.";
  } else if (values.expiryDate > MAX_CONTRACT_DATE) {
    errors.expiryDate = "Expiry date cannot be later than 31 Dec 2030.";
  }

  if (values.value !== "" && values.value !== null && values.value !== undefined) {
    const numeric = Number(values.value);
    if (!Number.isFinite(numeric)) errors.value = "Enter a valid number.";
    else if (numeric < 0) errors.value = "Value cannot be negative.";
  }

  if (!values.description.trim())
    errors.description = "Add a short description of the contract.";

  return errors;
}

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold/25 bg-gold/10 text-gold">
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <div>
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>
      </div>
    </div>
  );
}

export default function ContractForm({
  initialContract = null,
  mode = "create",
  onSubmit,
  saving = false,
}) {
  const navigate = useNavigate();
  const [values, setValues] = useState(() => valuesFromContract(initialContract));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [newFile, setNewFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const [removeExisting, setRemoveExisting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newLogo, setNewLogo] = useState(null);
  const [logoError, setLogoError] = useState("");
  const [removeLogo, setRemoveLogo] = useState(false);
  const [logoPreview, setLogoPreview] = useState("");
  const fileInputRef = useRef(null);
  const logoInputRef = useRef(null);
  const formRef = useRef(null);

  const busy = saving || submitting;
  const existingFileName =
    initialContract?.fileName && !removeExisting ? initialContract.fileName : null;
  const existingLogo =
    initialContract?.logoData && !removeLogo ? initialContract.logoData : null;

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
    if (name === "effectiveDate") {
      setErrors((current) => {
        if (!current.expiryDate) return current;
        const next = { ...current };
        delete next.expiryDate;
        return next;
      });
    }
  }

  function handleFiles(files) {
    const selected = files?.[0];
    if (!selected) return;
    const error = validateFile(selected);
    if (error) {
      setFileError(error);
      setNewFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setFileError("");
    setRemoveExisting(false);
    setNewFile(selected);
  }

  function clearFile() {
    setNewFile(null);
    setFileError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (initialContract?.fileName) setRemoveExisting(true);
  }

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  async function handleLogoFile(file) {
    if (!file) return;
    const error = validateLogoFile(file);
    if (error) {
      setLogoError(error);
      setNewLogo(null);
      setLogoPreview("");
      if (logoInputRef.current) logoInputRef.current.value = "";
      return;
    }
    setLogoError("");
    setRemoveLogo(false);
    setNewLogo(file);
    try {
      const preview = await readFileAsDataURL(file);
      setLogoPreview(preview);
    } catch {
      setLogoPreview("");
    }
  }

  function clearLogo() {
    setNewLogo(null);
    setLogoPreview("");
    setLogoError("");
    if (logoInputRef.current) logoInputRef.current.value = "";
    if (initialContract?.logoData) setRemoveLogo(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const intent =
      event.nativeEvent.submitter?.value || (mode === "edit" ? "save" : "create");
    const nextErrors = validate(values);
    setErrors(nextErrors);
    setSubmitError("");

    if (Object.keys(nextErrors).length > 0) {
      setSubmitError("Please complete the highlighted fields before continuing.");
      requestAnimationFrame(() => {
        formRef.current
          ?.querySelector('[aria-invalid="true"]')
          ?.focus({ preventScroll: false });
      });
      return;
    }

    setSubmitting(true);
    try {
      let fileMeta;
      if (newFile) {
        const fileData = await readFileAsDataURL(newFile);
        fileMeta = {
          fileName: newFile.name,
          fileSize: newFile.size,
          fileData,
        };
      } else if (removeExisting) {
        fileMeta = { fileName: null, fileSize: null, fileData: null };
      }

      let logoMeta;
      if (newLogo) {
        const logoData = await readFileAsDataURL(newLogo);
        logoMeta = { logoData, logoName: newLogo.name };
      } else if (removeLogo) {
        logoMeta = { logoData: null, logoName: null };
      }

      const valueTrimmed =
        values.value === "" || values.value === null || values.value === undefined
          ? null
          : Number(values.value);

      await onSubmit({
        values: {
          ...values,
          title: values.title.trim(),
          firstParty: values.firstParty.trim(),
          secondParty: values.secondParty.trim(),
          description: values.description.trim(),
          keyTerms: values.keyTerms.trim(),
          value: Number.isFinite(valueTrimmed) ? valueTrimmed : null,
          currency: values.currency || "USD",
        },
        fileMeta,
        logoMeta,
        intent,
      });
    } catch (error) {
      setSubmitError(
        error?.message || "Something went wrong while saving. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const attachedName = newFile?.name || existingFileName;
  const attachedSize = newFile?.size ?? initialContract?.fileSize;

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-5">
      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{submitError}</p>
        </div>
      )}

      <section className="card p-5 sm:p-6">
        <SectionHeading
          icon={FileText}
          title="Contract details"
          description="Core information used across your workspace and contract records."
        />

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Contract title"
            name="title"
            required
            value={values.title}
            onChange={handleChange}
            error={errors.title}
            placeholder="e.g. Master Service Agreement — Northwind"
            className="sm:col-span-2"
            autoComplete="off"
          />

          <Select
            label="Contract type"
            name="type"
            required
            value={values.type}
            onChange={handleChange}
            error={errors.type}
            placeholder="Select a contract type"
          >
            {CONTRACT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </Select>

          <div className="hidden sm:block" aria-hidden="true" />

          <Input
            label="First party name"
            name="firstParty"
            required
            value={values.firstParty}
            onChange={handleChange}
            error={errors.firstParty}
            placeholder="Your organisation"
            autoComplete="organization"
          />

          <Input
            label="Second party name"
            name="secondParty"
            required
            value={values.secondParty}
            onChange={handleChange}
            error={errors.secondParty}
            placeholder="Counterparty"
            autoComplete="organization"
          />

          <Input
            label="Effective date"
            name="effectiveDate"
            type="date"
            required
            max={MAX_CONTRACT_DATE}
            value={values.effectiveDate}
            onChange={handleChange}
            error={errors.effectiveDate}
          />

          <Input
            label="Expiry date"
            name="expiryDate"
            type="date"
            required
            min={values.effectiveDate || undefined}
            max={MAX_CONTRACT_DATE}
            value={values.expiryDate}
            onChange={handleChange}
            error={errors.expiryDate}
            hint={`Contracts are supported through 31 Dec 2030.`}
          />

          <Input
            label="Contract value"
            name="value"
            type="number"
            min={0}
            step="0.01"
            inputMode="decimal"
            value={values.value}
            onChange={handleChange}
            error={errors.value}
            placeholder="e.g. 50000"
            hint="Optional total contract value."
          />

          <Select label="Currency" name="currency" value={values.currency} onChange={handleChange}>
            {CURRENCIES.map((cur) => (
              <option key={cur} value={cur}>
                {cur}
              </option>
            ))}
          </Select>

          <Textarea
            label="Contract description"
            name="description"
            required
            rows={3}
            value={values.description}
            onChange={handleChange}
            error={errors.description}
            placeholder="Summarise what this agreement covers, who it involves and the commercial context."
            className="sm:col-span-2"
          />

          <Textarea
            label="Key terms and conditions"
            name="keyTerms"
            rows={5}
            value={values.keyTerms}
            onChange={handleChange}
            hint="Optional, but helps reviewers and the demo AI summary."
            placeholder="Payment terms, termination rights, liability caps, confidentiality obligations…"
            className="sm:col-span-2"
          />
        </div>
      </section>

      <section className="card p-5 sm:p-6">
        <SectionHeading
          icon={ImagePlus}
          title="Contract logo"
          description="Optional logo or company image shown on this contract. PNG, JPG, WEBP, SVG or GIF · up to 1 MB."
        />

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line/30 bg-navy-850">
            {logoPreview || existingLogo ? (
              <img
                src={logoPreview || existingLogo}
                alt="Logo preview"
                className="h-full w-full object-contain"
              />
            ) : (
              <ImagePlus className="h-6 w-6 text-muted/50" aria-hidden="true" />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={logoInputRef}
              type="file"
              accept={ACCEPTED_LOGO_TYPES.join(",") + ",.png,.jpg,.jpeg,.webp,.svg,.gif"}
              className="hidden"
              onChange={(event) => handleLogoFile(event.target.files?.[0])}
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => logoInputRef.current?.click()}
            >
              <ImagePlus className="h-3.5 w-3.5" />
              {(logoPreview || existingLogo) ? "Replace logo" : "Upload logo"}
            </Button>
            {(logoPreview || existingLogo) && (
              <Button type="button" variant="ghost" size="sm" onClick={clearLogo}>
                <X className="h-3.5 w-3.5" />
                Remove logo
              </Button>
            )}
          </div>
        </div>

        {logoError && (
          <p className="mt-2 text-xs text-red-300" role="alert">
            {logoError}
          </p>
        )}
        <p className="mt-3 text-[11px] leading-relaxed text-muted/60">
          The logo is stored locally in your browser for this demo. Nothing is
          uploaded to a server.
        </p>
      </section>

      <section className="card p-5 sm:p-6">
        <SectionHeading
          icon={Paperclip}
          title="Contract document"
          description="Upload the current version of the agreement as PDF, DOC or DOCX."
        />

        <div className="mt-5">
          <div
            role="button"
            tabIndex={0}
            onClick={openFilePicker}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openFilePicker();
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
              "focus-ring flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-6 py-8 text-center transition",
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
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/25 bg-gold/10 text-gold">
              <UploadCloud className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-medium text-mist">
              Drag and drop your document here
            </p>
            <p className="mt-1 text-xs text-muted">
              PDF, DOC or DOCX · up to 2 MB
            </p>
            <span className="mt-3 inline-flex h-8 items-center rounded-md border border-line/60 px-3 text-xs font-semibold text-gold-light">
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
                    {formatFileSize(attachedSize)} ·{" "}
                    {newFile ? "New upload" : "Current document"}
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

          <p className="mt-3 text-[11px] leading-relaxed text-muted/60">
            Files are stored locally in your browser for this demo. Nothing is
            uploaded to a server.
          </p>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
        <Button
          variant="ghost"
          onClick={() => navigate("/contracts")}
          disabled={busy}
        >
          Cancel
        </Button>

        {mode === "create" ? (
          <>
            <Button
              type="submit"
              value="Draft"
              variant="secondary"
              disabled={busy}
            >
              Save as Draft
            </Button>
            <Button
              type="submit"
              value="create"
              variant="primary"
              loading={busy}
            >
              Create Contract
            </Button>
          </>
        ) : (
          <Button type="submit" value="save" variant="primary" loading={busy}>
            Save Changes
          </Button>
        )}
      </div>
    </form>
  );
}
