import { Suspense } from "react";
import { AccentHeading } from "@/components/common/accent-heading";
import { LoadingGrid } from "@/components/common/loading-grid";
import type { MyTicketsTab } from "@/lib/api";
import { TicketsContent } from "@/features/my-tickets/tickets-content";

type MyTicketsPageProps = { tab: MyTicketsTab };

/* Mockup 08: the heading stays while the tabs and their tickets load. */
export function MyTicketsPage({ tab }: MyTicketsPageProps) {
  return (
    <div className="pb-16">
      <AccentHeading as="h1" light="My" accent="Tickets" className="text-center" />
      <Suspense
        fallback={
          <LoadingGrid
            count={2}
            label="Loading your tickets"
            className="mt-10 sm:grid-cols-1 lg:grid-cols-1"
          />
        }
      >
        <TicketsContent tab={tab} />
      </Suspense>
    </div>
  );
}
