import Link from "next/link";
import { EmptyState } from "@/components/common/empty-state";
import { TicketCard } from "@/components/common/ticket-card";
import { api } from "@/lib/api";
import { CardRow } from "@/features/home/card-row";
import { SaveButton } from "@/features/home/save-button";

export async function PopularCards() {
  const { items } = await api.listEvents({ sort: "popularity", limit: 8 });
  if (items.length === 0) {
    return (
      <div className="col-span-full">
        <EmptyState
          headingLevel="h3"
          title="No popular events right now"
          action={
            <Link href="/events" className="font-semibold text-blue-dark underline underline-offset-4">
              Browse all events
            </Link>
          }
        />
      </div>
    );
  }
  return (
    <CardRow count={items.length} noun="events" navClassName="col-start-3 pl-2 max-md:row-start-2">
      {items.map((event) => (
        <li
          key={event.id}
          className="grid w-[85%] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-4.5rem)/4)]"
        >
          <TicketCard event={event} action={<SaveButton eventId={event.id} title={event.title} />} />
        </li>
      ))}
    </CardRow>
  );
}
