import { Skeleton } from "@/components/ui/skeleton";

type LoadingGridProps = { count?: number; label?: string };

/* Card placeholders while a list loads. Screen readers hear the label once; the pulse stops when the
   user prefers reduced motion (R-A11Y-6, R-A11Y-7). */
export function LoadingGrid({ count = 6, label = "Loading events" }: LoadingGridProps) {
  return (
    <div role="status" aria-live="polite" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} aria-hidden="true" className="space-y-3 rounded-card border border-gray-200 p-4">
          <Skeleton className="aspect-video w-full rounded-control motion-reduce:animate-none" />
          <Skeleton className="h-5 w-3/4 motion-reduce:animate-none" />
          <Skeleton className="h-4 w-1/2 motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}
