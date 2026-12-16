import type { Metadata } from "next";
import Link from "next/link";
import { AccentHeading } from "@/components/common/accent-heading";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Event not found – Tixora" };

/* An unknown or unpublished event. Without this file the root page would render inside the attendee
   layout and show the navbar twice. */
export default function NotFound() {
  return (
    <div className="pb-16">
      <AccentHeading as="h1" light="Event" accent="not found" />
      <p className="mt-4 max-w-md text-muted">The link may be wrong, or the event was removed.</p>
      <Button asChild size="lg" className="mt-8">
        <Link href="/events">Explore events</Link>
      </Button>
    </div>
  );
}
