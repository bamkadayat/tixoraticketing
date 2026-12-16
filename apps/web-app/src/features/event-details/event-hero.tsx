import Link from "next/link";
import { CalendarDays, ChevronLeft, MapPin } from "lucide-react";
import type { Event } from "@tixora/shared";
import { AccentHeading } from "@/components/common/accent-heading";
import { dateLine, timeLine } from "@/features/event-details/event-when";
import { HeroFact } from "@/features/event-details/hero-fact";
import { HeroTags } from "@/features/event-details/hero-tags";

type EventHeroProps = { event: Event };

/* The accent line is what follows " – " or ": " ("Nattlys Trio – / Winter Session"), otherwise the
   last word (mockup 04: "Winter Light / Festival"). */
function splitTitle(title: string): { bold?: string; accent: string } {
  const part = /^(.+?(?: –|:)) (.+)$/.exec(title.trim());
  if (part?.[1] !== undefined && part[2] !== undefined) return { bold: part[1], accent: part[2] };
  const at = title.trim().lastIndexOf(" ");
  return at === -1 ? { accent: title } : { bold: title.slice(0, at), accent: title.slice(at + 1) };
}

/* The hero's text column (F3-AC2). The top padding clears the floating navbar. Back goes to Explore
   without its filters, so it works the same from a shared link or a new tab. */
export function EventHero({ event }: EventHeroProps) {
  const first = event.dates[0];
  return (
    <div className="relative col-start-2 row-start-1 flex flex-col items-start gap-6 pt-28 pb-16 text-white sm:pt-32 lg:pb-24">
      <Link
        href="/events"
        aria-label="Back to events"
        className="inline-flex size-12 items-center justify-center rounded-full border border-mist outline-none hover:bg-leaf focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky focus-visible:outline-solid"
      >
        <ChevronLeft className="size-5" aria-hidden="true" />
      </Link>
      <HeroTags event={event} />
      <AccentHeading as="h1" {...splitTitle(event.title)} onDark stacked className="text-5xl md:text-6xl" />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
        <HeroFact icon={CalendarDays} detail={timeLine(event)}>
          <time dateTime={first?.startsAt}>{dateLine(event)}</time>
        </HeroFact>
        <div aria-hidden="true" className="hidden h-10 w-px bg-mist sm:block" />
        <HeroFact icon={MapPin} detail={`${event.venue.address}, ${event.venue.city}`}>
          {event.venue.name}
        </HeroFact>
      </div>
    </div>
  );
}
