import Link from "next/link";
import { MapPin } from "lucide-react";
import type { Event } from "@tixora/shared";
import { CoverImage } from "@/components/common/cover-image";
import { DateBox } from "@/components/common/date-box";
import { Perforation } from "@/components/common/perforation";
import { formatPriceFrom } from "@/lib/format";
import { EventTags } from "@/features/explore/event-tags";

type EventListCardProps = { event: Event };

const focusRing =
  "outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-sky";

/* The list view's wide ticket-style card (no mockup, Q-029): photo on top on mobile, on the left
   from 640px (F2-AC7). Get tickets goes to checkout, as on the event page (F3), and only while the
   event is on sale; a sold-out event shows its tag instead. */
export function EventListCard({ event }: EventListCardProps) {
  const href = `/events/${event.slug}`;
  return (
    <article className="relative flex flex-col rounded-card bg-primary text-white sm:flex-row">
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-card sm:w-60 sm:shrink-0 sm:rounded-tr-none sm:rounded-bl-card">
        <CoverImage src={event.coverImage} alt={event.coverAlt} sizes="(min-width: 640px) 240px, 100vw" />
      </div>
      <div className="flex flex-1 flex-col items-start gap-3 px-4 pt-4 pb-7 sm:px-6">
        <EventTags event={event} />
        <DateBox dates={event.dates} timeZone={event.timeZone} />
        <h3 className="font-heading text-lg leading-snug font-bold">
          <Link href={href} className={`rounded-control ${focusRing}`}>
            {event.title}
          </Link>
        </h3>
        <p className="flex items-start gap-1.5 text-sm text-mist-light">
          <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            {event.venue.name}, {event.venue.city}
            {event.tiers.length > 0 ? ` · ${formatPriceFrom(event)}` : null}
          </span>
        </p>
        <p className="line-clamp-2 text-sm text-mist-light">{event.description}</p>
        {event.status === "on_sale" ? (
          <Link
            href={`${href}/checkout`}
            className={`mt-auto inline-flex min-h-11 w-full items-center justify-center self-end rounded-control bg-action px-5 font-semibold text-primary hover:bg-amber sm:w-auto ${focusRing}`}
          >
            <span>
              Get tickets <span className="sr-only">for {event.title}</span>
            </span>
          </Link>
        ) : null}
      </div>
      <Perforation />
    </article>
  );
}
