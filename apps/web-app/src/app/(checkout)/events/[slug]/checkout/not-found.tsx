import type { Metadata } from "next";
import Link from "next/link";
import { AccentHeading } from "@/components/common/accent-heading";
import { Button } from "@/components/ui/button";
import { CheckoutFrame } from "@/features/checkout/checkout-frame";

export const metadata: Metadata = { title: "Event not found – Tixora" };

/* An unknown or unpublished event, inside the checkout frame with the logo only: there is no event to
   go back to. */
export default function NotFound() {
  return (
    <CheckoutFrame>
      <AccentHeading as="h1" light="Event" accent="not found" />
      <p className="mt-4 max-w-md text-muted">The link may be wrong, or the event was removed.</p>
      <Button asChild size="lg" className="mt-8">
        <Link href="/events">Explore events</Link>
      </Button>
    </CheckoutFrame>
  );
}
