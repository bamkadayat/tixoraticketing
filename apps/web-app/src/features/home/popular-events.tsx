import { Suspense } from "react";
import Link from "next/link";
import { AccentHeading } from "@/components/common/accent-heading";
import { LoadingGrid } from "@/components/common/loading-grid";
import { CardsBoundary } from "@/features/home/cards-boundary";
import { PopularCards } from "@/features/home/popular-cards";

/* Mockup 01. Only the cards load and fail; the heading and the link stay (F1-AC7). The grid puts the
   row's previous/next buttons beside the heading. */
export function PopularEvents() {
  return (
    <section aria-labelledby="popular-heading">
      <div className="mx-auto grid max-w-[1180px] grid-cols-[1fr_auto] gap-x-4 gap-y-8 px-6 py-16 md:py-24">
        <div className="min-w-0">
          <AccentHeading id="popular-heading" light="POPULAR" accent="EVENTS" />
          <p className="mt-2 text-muted">Trending experiences you don't want to miss.</p>
        </div>
        <CardsBoundary>
          <Suspense
            fallback={
              <div className="col-span-full">
                <LoadingGrid count={4} label="Loading popular events" className="lg:grid-cols-4" />
              </div>
            }
          >
            <PopularCards />
          </Suspense>
        </CardsBoundary>
        <Link
          href="/events"
          className="col-span-full inline-flex min-h-11 items-center justify-self-center rounded-control bg-blue-dark px-5 font-semibold text-white outline-none hover:bg-primary focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-blue-dark"
        >
          Discover more events
        </Link>
      </div>
    </section>
  );
}
