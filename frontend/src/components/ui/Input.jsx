import { useId } from "react";

/** A styled input with optional, programmatically associated helper/error text. */
export default function Input({
  id,
  error,
  helperText,
  className = "",
  "aria-describedby": describedBy,
  ...props
}) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;
  const helperId = `${fieldId}-help`;
  const descriptionIds = [
    describedBy,
    error ? errorId : null,
    helperText ? helperId : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={descriptionIds || undefined}
        className={`min-h-11 w-full rounded-control border bg-background-raised px-4 py-2 text-body text-text-primary placeholder:text-text-secondary focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent ${error ? "border-accent" : "border-border-subtle"} ${className}`}
        {...props}
      />
      {helperText && (
        <p id={helperId} className="mt-2 text-small text-text-secondary">
          {helperText}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-2 text-small text-text-secondary">
          {error}
        </p>
      )}
    </>
  );
}
