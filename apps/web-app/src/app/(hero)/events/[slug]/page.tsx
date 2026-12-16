import type { Metadata } from "next";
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

export default async function Page({ params }: Props) {
  return <EventPage event={await loadEvent((await params).slug)} />;
}
