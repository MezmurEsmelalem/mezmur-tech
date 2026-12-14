import { Card, Skeleton, Spinner } from "./ui";

export function InlineSpinner({ label = "Loading", className = "" }) {
  return (
    <span
      role="status"
      aria-label={label}
      className={`inline-flex items-center gap-2 text-small text-text-secondary ${className}`}
    >
      <Spinner />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function FullAreaLoading({ label = "Loading admin page" }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="grid min-h-[calc(100vh-4rem)] place-items-center p-6"
    >
      <div className="w-full max-w-3xl space-y-4">
        <p className="sr-only">{label}</p>
        <Skeleton className="h-8 w-1/3 motion-safe:animate-pulse" />
        <Skeleton className="h-4 w-2/3 motion-safe:animate-pulse" />
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((item) => (
            <Card key={item} aria-hidden="true">
              <Skeleton className="h-4 w-1/3 motion-safe:animate-pulse" />
              <Skeleton className="mt-5 h-8 w-1/2 motion-safe:animate-pulse" />
              <Skeleton className="mt-3 h-4 w-2/3 motion-safe:animate-pulse" />
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminLoading({ rows = 3, label = "Loading admin content" }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="space-y-4 py-4">
      <p className="sr-only">{label}</p>
      {[...Array(rows)].map((_, index) => (
        <Card key={index} aria-hidden="true" className="flex items-center gap-4">
          <Skeleton className="h-12 w-12 motion-safe:animate-pulse" />
          <div className="min-w-0 flex-1">
            <Skeleton className="h-4 w-1/3 motion-safe:animate-pulse" />
            <Skeleton className="mt-3 h-4 w-2/3 motion-safe:animate-pulse" />
          </div>
          <Skeleton className="h-8 w-20 motion-safe:animate-pulse" />
        </Card>
      ))}
    </div>
  );
}
