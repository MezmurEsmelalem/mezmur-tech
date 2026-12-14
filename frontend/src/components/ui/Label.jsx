/** Associates visible form text with the control identified by htmlFor. */
export default function Label({ htmlFor, required = false, className = "", children, ...props }) {
  return (
    <label
      htmlFor={htmlFor}
      className={`mb-2 block text-caption font-medium text-text-secondary ${className}`}
      {...props}
    >
      {children}
      {required && (
        <span aria-hidden="true" className="ml-1 text-text-primary">
          *
        </span>
      )}
    </label>
  );
}
