/** Small token-based spinner that becomes a static ring under reduced motion. */
export default function Spinner({ className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block h-4 w-4 rounded-pill border-2 border-accent border-r-transparent motion-safe:animate-spin ${className}`}
    />
  );
}
