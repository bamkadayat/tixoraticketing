import { Clock } from "lucide-react";
import type { Event } from "@tixora/shared";
import { categoryLabel } from "@/lib/format";

type HeroTagsProps = { event: Event };

const HOUR_MS = 3_600_000;
const outline = "inline-flex items-center gap-1.5 rounded-control border border-mist px-2.5 py-1";

function duration({ dates }: Event): string {
  const [first] = dates;
  if (dates.length > 1 || first === undefined) return `${String(dates.length)} days`;
  const hours = Math.round((Date.parse(first.endsAt) - Date.parse(first.startsAt)) / HOUR_MS);
  return hours === 1 ? "1 hour" : `${String(hours)} hours`;
}

/* Only the access features the venue has; the tag is left out when it has none. */
function access({ venue }: Event): string {
  const a = venue.accessibility;
  const labels: [boolean, string][] = [
    [a.stepFree, "Step-free"],
    [a.hearingLoop, "Hearing loop"],
    [a.quietZone, "Quiet zone"],
  ];
  return labels
    .filter(([has]) => has)
    .map(([, label]) => label)
    .join(" · ");
}

/* Category, duration and accessibility tags (mockup 04). A local copy of the tag styles until a shared
   EventTags exists (requested in the PR). */
export function HeroTags({ event }: HeroTagsProps) {
  const accessText = access(event);
  return (
    <ul className="flex flex-wrap gap-2 text-sm font-semibold">
      <li className="rounded-control bg-amber px-2.5 py-1 text-primary">{categoryLabel(event.category)}</li>
      <li className={outline}>
        <Clock className="size-4" aria-hidden="true" />
        {duration(event)}
      </li>
      {accessText === "" ? null : <li className={outline}>{accessText}</li>}
    </ul>
  );
}
