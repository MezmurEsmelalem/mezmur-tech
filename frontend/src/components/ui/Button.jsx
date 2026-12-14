import Spinner from "./Spinner";

const variants = {
  primary: "border border-accent bg-background-base text-text-primary shadow-glow hover:border-accent-hover hover:bg-background-raised",
  secondary: "border border-border-subtle bg-transparent text-text-primary hover:border-border-strong hover:bg-surface",
  ghost: "text-text-secondary hover:text-text-primary",
};

const sizes = {
  sm: "min-h-9 px-4 text-small",
  md: "min-h-10 px-5 text-small",
  lg: "min-h-12 px-6 text-body",
};

/** A token-based action that can render as a button, router Link, or anchor. */
export default function Button({
  as: Component = "button",
  variant = "primary",
  size = "md",
  className = "",
  children,
  disabled = false,
  loading = false,
  type,
  onClick,
  ...props
}) {
  const unavailable = disabled || loading;
  const isButton = Component === "button";

  const handleClick = (event) => {
    if (unavailable) {
      event.preventDefault();
      return;
    }

    onClick?.(event);
  };

  return (
    <Component
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-pill font-medium transition-opacity duration-fast ease-standard focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background-base disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      onClick={handleClick}
      {...(isButton
        ? { type: type ?? "button", disabled: unavailable }
        : {
            "aria-disabled": unavailable || undefined,
            tabIndex: unavailable ? -1 : props.tabIndex,
          })}
      aria-busy={loading || undefined}
    >
      {loading && (
        <>
          <Spinner />
          <span className="sr-only">Loading</span>
        </>
      )}
      {children}
    </Component>
  );
}
