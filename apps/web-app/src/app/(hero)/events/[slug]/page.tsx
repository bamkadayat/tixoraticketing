import type { Metadata } from "next";
import { api } from "@/lib/api";
import { EventPage } from "@/features/event-details/event-page";
import { loadEvent } from "@/features/event-details/load-event";

type Props = PageProps<"/events/[slug]">;

/* By slug or id (Q-018); both point search engines at the slug address. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await loadEvent((await params).slug);
  return {
    title: `${event.title} – Tixora`,
    description: event.description,
    alternates: { canonical: `/events/${event.slug}` },
  };
}

/* The organizer needs the event's organizerId, so it loads after the event (Q-040). */
export default async function Page({ params }: Props) {
  const event = await loadEvent((await params).slug);
  return <EventPage event={event} organizer={await api.getOrganizer(event.organizerId)} />;
}
