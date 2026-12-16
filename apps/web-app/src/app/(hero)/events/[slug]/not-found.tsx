import type { Metadata } from "next";
import Link from "next/link";
import { AccentHeading } from "@/components/common/accent-heading";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Event not found – Tixora" };

/* An unknown slug or id, or an event that isn't public (F3-AC5). Renders inside the hero layout, so
   the top padding clears the floating navbar. */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-[1180px] px-6 pt-32 pb-16">
      <AccentHeading as="h1" light="Event" accent="not found" />
      <p className="mt-4 max-w-md text-muted">The link may be wrong, or the event was removed.</p>
      <Button asChild size="lg" className="mt-8">
        <Link href="/events">Explore events</Link>
      </Button>
    </div>
  );
}
