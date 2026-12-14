import Container from "./Container";

/** Provides consistent section rhythm and the shared content container. */
export default function Section({
  as: Element = "section",
  id,
  className = "",
  contentClassName = "",
  children,
  ...props
}) {
  return (
    <Element id={id} className={`py-section ${className}`} {...props}>
      <Container className={contentClassName}>{children}</Container>
    </Element>
  );
}
