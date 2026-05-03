import { forwardRef } from "react";
import { cn } from "@/shared/lib/cn.js";

export function Button({
  children,
  className,
  variant = "primary",
  size = "md",
  ...props
}) {
  return (
    <button
      className={cn("ui-button", `ui-button--${variant}`, `ui-button--${size}`, className)}
      {...props}
    >
      {children}
    </button>
  );
}

function FieldShell({ label, error, helperText, children }) {
  return (
    <label className="field-shell">
      {label && <span className="field-label">{label}</span>}
      {children}
      {error ? (
        <span className="field-error">{error}</span>
      ) : helperText ? (
        <span className="field-helper">{helperText}</span>
      ) : null}
    </label>
  );
}

export const Input = forwardRef(function Input(
  { label, error, helperText, className, ...props },
  ref
) {
  return (
    <FieldShell error={error} helperText={helperText} label={label}>
      <input className={cn("ui-input", className)} ref={ref} {...props} />
    </FieldShell>
  );
});

export const Select = forwardRef(function Select(
  { label, error, helperText, className, children, ...props },
  ref
) {
  return (
    <FieldShell error={error} helperText={helperText} label={label}>
      <select className={cn("ui-input", className)} ref={ref} {...props}>
        {children}
      </select>
    </FieldShell>
  );
});

export const Textarea = forwardRef(function Textarea(
  { label, error, helperText, className, ...props },
  ref
) {
  return (
    <FieldShell error={error} helperText={helperText} label={label}>
      <textarea
        className={cn("ui-input ui-textarea", className)}
        ref={ref}
        {...props}
      />
    </FieldShell>
  );
});
