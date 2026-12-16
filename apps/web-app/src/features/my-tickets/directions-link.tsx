import type { Venue } from "@tixora/shared";
import { MapPin } from "lucide-react";
import { iconControl } from "@/features/my-tickets/icon-control";

type DirectionsLinkProps = { venue: Venue };

/* Google Maps directions by address: no API key, and phones open their maps app. */
export function DirectionsLink({ venue }: DirectionsLinkProps) {
  const destination = `${venue.name}, ${venue.address}, ${venue.postalCode} ${venue.city}`;
  return (
    <a
      href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Directions to ${venue.name} (Google Maps, opens in a new tab)`}
      title="Directions"
      className={iconControl}
    >
      <MapPin className="size-5 text-blue-dark" aria-hidden="true" />
    </a>
  );
}
