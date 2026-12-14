/** Shared placeholder; shimmer is omitted when reduced motion is requested. */
export default function Skeleton({ className = "", ...props }) {
  return (
    <span
      aria-hidden="true"
      className={`block rounded-control bg-background-raised ${className}`}
      {...props}
    />
  );
}
