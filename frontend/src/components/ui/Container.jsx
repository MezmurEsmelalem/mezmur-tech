/** Constrains content to the shared responsive layout width. */
export default function Container({ as: Element = "div", className = "", children, ...props }) {
  return (
    <Element
      className={`mx-auto w-full max-w-content px-container ${className}`}
      {...props}
    >
      {children}
    </Element>
  );
}
