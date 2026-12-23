import { Skeleton } from "@/components/ui/skeleton";

const pulse = "motion-reduce:animate-none";

/* Placeholders in the loaded page's shape (#306): summary, tab row, then two order cards, so nothing
   jumps when the tickets arrive. Screen readers hear the label once (R-A11Y-6, R-A11Y-7). */
export function TicketsLoading() {
  return (
    <div role="status" aria-live="polite" className="relative mt-2">
      <span className="sr-only">Loading your tickets</span>
      <div aria-hidden="true">
        <Skeleton className={`h-7 w-56 ${pulse}`} />
        <div className="mt-8 border-b border-gray-200 pb-4">
          <Skeleton className={`h-12 w-72 ${pulse}`} />
        </div>
        <ul className="mt-8 flex flex-col gap-6">
          {[0, 1].map((i) => (
            <li
              key={i}
              className="grid gap-5 rounded-card border border-gray-200 p-3 sm:p-5 md:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[20rem_minmax(0,1fr)_16rem] lg:gap-8"
            >
              <Skeleton
                className={`aspect-video rounded-control md:aspect-auto md:min-h-48 lg:min-h-52 ${pulse}`}
              />
              <div className="flex flex-col gap-3 md:py-2">
                <Skeleton className={`h-8 w-3/4 ${pulse}`} />
                <Skeleton className={`h-5 w-1/2 ${pulse}`} />
                <Skeleton className={`h-5 w-2/3 ${pulse}`} />
              </div>
              <Skeleton className={`h-40 md:col-span-2 lg:col-span-1 ${pulse}`} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
