import type { Event } from "@tixora/shared";
import { CoverImage } from "@/components/common/cover-image";
import { EventHero } from "@/features/event-details/event-hero";
import { PriceCard } from "@/features/event-details/price-card";

type EventPageProps = { event: Event };

/* Page frame for mockup 04. Mobile: one column with 24px sides. From lg, the tracks are side | content |
   gap | 360px card column | side, sized so the content lines up with the 1180px navbar.
   Row 1 is the hero: a full-width photo backdrop with the text in the content column; on desktop the
   price card sits beside it in the card column. Later sections (#126) go in row 2.
   DOM order is hero, price card, sections, so on mobile the card sits directly under the hero
   (F3-AC6). */
export function EventPage({ event }: EventPageProps) {
  return (
    <div className="grid grid-cols-[1.5rem_minmax(0,1fr)_1.5rem] lg:grid-cols-[minmax(1.5rem,1fr)_minmax(0,45.75rem)_2.5rem_22.5rem_minmax(1.5rem,1fr)]">
      <div className="relative isolate col-span-full row-start-1 overflow-hidden bg-primary">
        <div className="absolute inset-0 -z-20">
          <CoverImage src={event.coverImage} alt={event.coverAlt} sizes="100vw" />
        </div>
        {/* Solid overlay: hero text stays at 4.5:1 or more over any photo (R-A11Y-4). */}
        <div className="absolute inset-0 -z-10 bg-primary/85" />
      </div>
      <EventHero event={event} />
      <PriceCard event={event} />
    </div>
  );
}
