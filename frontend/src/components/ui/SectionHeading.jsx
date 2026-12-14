/** Renders a section label and configurable heading without assuming page hierarchy. */
export default function SectionHeading({
  eyebrow,
  title,
  description,
  as: Heading = "h2",
  align = "left",
  className = "",
}) {
  const alignment = align === "center" ? "text-center" : "text-left";

  return (
    <div className={`${alignment} ${className}`}>
      {eyebrow && (
        <p className="mb-3 text-caption font-medium text-text-secondary">
          {eyebrow}
        </p>
      )}
      <Heading className="text-h2">{title}</Heading>
      {description && (
        <p className="mt-4 max-w-2xl text-body text-text-secondary">
          {description}
        </p>
      )}
    </div>
  );
}
