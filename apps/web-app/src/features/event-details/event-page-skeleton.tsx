import { Skeleton } from "@/components/ui/skeleton";

const bar = "bg-leaf motion-reduce:animate-none";

/* Stands in for the hero while the event loads (R-A11Y-9). Screen readers hear the label once. */
export function EventPageSkeleton() {
  return (
    <div role="status" className="bg-primary">
      <span className="sr-only">Loading event</span>
      <div
        aria-hidden="true"
        className="mx-auto flex max-w-[1180px] flex-col gap-6 px-6 pt-28 pb-16 sm:pt-32 lg:pb-24"
      >
        <Skeleton className={`size-12 rounded-full ${bar}`} />
        <Skeleton className={`h-7 w-56 ${bar}`} />
        <Skeleton className={`h-24 w-full max-w-md ${bar}`} />
        <Skeleton className={`h-12 w-full max-w-sm ${bar}`} />
      </div>
    </div>
  );
}
