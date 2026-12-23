import { Suspense } from "react";
import type { MyTicketsTab } from "@/lib/api";
import { TicketsContent } from "@/features/my-tickets/tickets-content";
import { TicketsHeading } from "@/features/my-tickets/tickets-heading";
import { TicketsLoading } from "@/features/my-tickets/tickets-loading";

type MyTicketsPageProps = { tab: MyTicketsTab };

/* The heading and peaks stay while the tabs and their tickets load (#306). */
export function MyTicketsPage({ tab }: MyTicketsPageProps) {
  return (
    <div className="relative pb-16">
      <TicketsHeading />
      <Suspense fallback={<TicketsLoading />}>
        <TicketsContent tab={tab} />
      </Suspense>
    </div>
  );
}
