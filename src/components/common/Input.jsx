import { useId } from "react";
import { cn } from "../../utils/helpers.js";

const fieldBase =
  "w-full rounded-lg border bg-navy-850/70 px-3.5 py-2.5 text-sm text-mist shadow-inner shadow-black/10 transition placeholder:text-muted/50 focus:border-gold/70 focus:outline-none focus:ring-2 focus:ring-gold/20 disabled:cursor-not-allowed disabled:opacity-60";

const errorBase =
  "border-red-500/60 focus:border-red-400 focus:ring-red-500/20";

function Field({ label, error, hint, required, htmlFor, children, className }) {
  return (
    <div className={cn("w-full", className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="mb-1.5 flex items-center gap-1 text-xs font-medium text-mist"
        >
          {label}
          {required && <span className="text-gold">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="mt-1.5 text-xs text-red-300">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-muted/80">{hint}</p>
      ) : null}
    </div>
  );
}

export default function Input({
  label,
  error,
  hint,
  required = false,
  className,
  id,
  ...props
}) {
  const autoId = useId();
  const fieldId = id || autoId;

  return (
    <Field
      label={label}
      error={error}
      hint={hint}
      required={required}
      htmlFor={fieldId}
      className={className}
    >
      <input
        id={fieldId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={cn(fieldBase, error && errorBase)}
        {...props}
      />
    </Field>
  );
}

export function Textarea({
  label,
  error,
  hint,
  required = false,
  className,
  id,
  rows = 4,
  ...props
}) {
  const autoId = useId();
  const fieldId = id || autoId;

  return (
    <Field
      label={label}
      error={error}
      hint={hint}
      required={required}
      htmlFor={fieldId}
      className={className}
    >
      <textarea
        id={fieldId}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={cn(fieldBase, "resize-y leading-relaxed", error && errorBase)}
        {...props}
      />
    </Field>
  );
}

export function Select({
  label,
  error,
  hint,
  required = false,
  className,
  id,
  children,
  placeholder,
  ...props
}) {
  const autoId = useId();
  const fieldId = id || autoId;

  return (
    <Field
      label={label}
      error={error}
      hint={hint}
      required={required}
      htmlFor={fieldId}
      className={className}
    >
      <select
        id={fieldId}
        aria-invalid={Boolean(error)}
        className={cn(fieldBase, "appearance-none pr-9", error && errorBase)}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239FB0BF' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 12px center",
        }}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {children}
      </select>
    </Field>
  );
}
