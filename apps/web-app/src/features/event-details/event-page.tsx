import type { Event, Organizer } from "@tixora/shared";
import { CoverImage } from "@/components/common/cover-image";
import { AboutSection } from "@/features/event-details/about-section";
import { AccessibilityList } from "@/features/event-details/accessibility-list";
import { AskAbout } from "@/features/event-details/ask-about";
import { EventHero } from "@/features/event-details/event-hero";
import { Highlights } from "@/features/event-details/highlights";
import { OrganizerCard } from "@/features/event-details/organizer-card";
import { PriceCard } from "@/features/event-details/price-card";

type EventPageProps = { event: Event; organizer: Organizer };

/* Page frame for mockup 04. Mobile: one column with 24px sides. From lg, the tracks are side | content |
   gap | 360px card column | side, sized so the content lines up with the 1180px navbar.
   Row 1 is the hero: a full-width photo backdrop with the text in the content column; on desktop the
   price card sits beside it in the card column. Row 2 holds About, Highlights and Ask in the content
   column and the organizer and accessibility cards in the card column (two side by side from md).
   DOM order is hero, price card, main, aside, so on mobile the card sits directly under the hero
   (F3-AC6). */
export function EventPage({ event, organizer }: EventPageProps) {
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
      <div className="col-start-2 mt-12 flex flex-col gap-10 lg:row-start-2 lg:mt-16">
        <AboutSection description={event.description} />
        <Highlights highlights={event.highlights} />
        <AskAbout venue={event.venue} />
      </div>
      <aside
        aria-label="Organizer and accessibility"
        className="col-start-2 mt-6 grid content-start items-start gap-6 md:grid-cols-2 lg:col-start-4 lg:row-start-2 lg:mt-16 lg:grid-cols-1"
      >
        <OrganizerCard organizer={organizer} />
        <AccessibilityList venue={event.venue} />
      </aside>
    </div>
  );
}
