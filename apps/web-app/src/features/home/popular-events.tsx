import { Suspense } from "react";
import Link from "next/link";
import { AccentHeading } from "@/components/common/accent-heading";
import { LoadingGrid } from "@/components/common/loading-grid";
import { CardsBoundary } from "@/features/home/cards-boundary";
import { PopularCards } from "@/features/home/popular-cards";

/* Mockup 01. Only the cards load and fail; the heading and "See all" stay (F1-AC7). From md the grid puts
   "See all" (column 2) and the row's previous/next buttons (column 3) beside the heading; padding, not a
   column gap, spaces them, so "See all" stays flush right while the cards load or fail. On phones the
   heading takes the full width and "See all" and the buttons share the row below it (#364). */
export function PopularEvents() {
  return (
    <section aria-labelledby="popular-heading">
      <div className="mx-auto grid max-w-[1180px] grid-cols-[1fr_auto_auto] gap-y-6 px-6 py-16 md:gap-y-8 md:py-24">
        <div className="col-span-full min-w-0 md:col-span-1 md:pr-4">
          <AccentHeading id="popular-heading" light="POPULAR" accent="EVENTS" />
          <p className="mt-2 text-muted">Trending experiences you don't want to miss.</p>
        </div>
        <Link
          href="/events"
          aria-label="See all events"
          className="col-start-1 row-start-2 inline-flex min-h-11 items-center self-end justify-self-start rounded-control border border-gray-400 bg-white px-4 font-semibold whitespace-nowrap text-primary outline-none hover:bg-gray-50 focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-blue-dark md:col-start-2 md:row-start-1 md:justify-self-auto"
        >
          See all
        </Link>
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
      </div>
    </section>
  );
}
