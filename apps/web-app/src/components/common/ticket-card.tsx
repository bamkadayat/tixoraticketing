import Link from "next/link";
import { MapPin } from "lucide-react";
import type { Event } from "@tixora/shared";
import { categoryLabel, eventBadges, formatPriceFrom } from "@/lib/format";
import { CoverImage } from "./cover-image";
import { DateBox } from "./date-box";
import { Perforation } from "./perforation";
import { StatusTag } from "./status-tag";

type TicketCardProps = {
  event: Event;
  /* The feature's save (heart) button. It sits outside the link, so the card has no nested controls. */
  action?: React.ReactNode;
};

/* Dark ticket-style card (R-DESIGN-6, mockup 01). The title link covers the whole card. */
export function TicketCard({ event, action }: TicketCardProps) {
  const days = event.dates.length;
  return (
    <article className="relative flex flex-col rounded-card bg-primary text-white has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-blue-dark">
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-card">
        <CoverImage
          src={event.coverImage}
          alt={event.coverAlt}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-control bg-amber px-2 py-1 text-xs font-semibold text-primary">
            {categoryLabel(event.category)}
          </span>
          {days > 1 ? (
            <span className="rounded-control bg-primary px-2 py-1 text-xs font-semibold text-white">
              {days} days
            </span>
          ) : null}
          {event.status === "sold_out" ? <StatusTag status="sold_out" /> : null}
          {eventBadges(event).map((badge) => (
            <StatusTag key={badge} status={badge} />
          ))}
        </div>
      </div>
      <div className="flex flex-1 flex-col items-start gap-3 px-4 pt-4 pb-7">
        <DateBox dates={event.dates} timeZone={event.timeZone} />
        <h3 className="font-heading text-lg leading-snug font-bold">
          <Link
            href={`/events/${event.slug}`}
            className="outline-none after:absolute after:inset-0 after:content-['']"
          >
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
      </div>
      <Perforation />
      {/* After the title in reading and tab order; shown over the photo. */}
      {action === undefined ? null : <div className="absolute top-3 right-3 z-10">{action}</div>}
    </article>
  );
}
