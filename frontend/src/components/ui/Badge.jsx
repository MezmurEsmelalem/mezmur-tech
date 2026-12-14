const variants = {
  neutral: "border-border-subtle bg-transparent text-text-secondary",
  accent: "border-accent bg-accent-soft text-text-primary",
};

/** A compact label using the shared neutral or semantic palette. */
export default function Badge({
  as: Element = "span",
  variant = "neutral",
  className = "",
  children,
  ...props
}) {
  return (
    <Element
      className={`inline-flex items-center rounded-pill border px-3 py-1 text-caption font-medium ${variants[variant] ?? variants.neutral} ${className}`}
      {...props}
    >
      {children}
    </Element>
  );
}
