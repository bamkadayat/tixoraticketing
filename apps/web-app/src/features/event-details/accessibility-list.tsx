import { Check, X } from "lucide-react";
import type { Venue } from "@tixora/shared";
import { accessItems } from "@/features/event-details/access-items";
import { sectionCard, sectionHeading } from "@/features/event-details/section-styles";

type AccessibilityListProps = { venue: Venue };

/* Mockup 04's accessibility card: every feature as ✓ or ✗ with its own words, then the venue's notes. */
export function AccessibilityList({ venue }: AccessibilityListProps) {
  const notes = venue.accessibility.notes;
  return (
    <section aria-labelledby="accessibility-heading" className={sectionCard}>
      <h2 id="accessibility-heading" className={sectionHeading}>
        Accessibility
      </h2>
      <ul className="flex flex-col gap-2">
        {accessItems(venue).map(({ has, text }) => (
          <li key={text} className="flex items-start gap-2.5">
            {has ? (
              <Check className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
            ) : (
              <X className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden="true" />
            )}
            {text}
          </li>
        ))}
      </ul>
      {notes === undefined ? null : <p className="text-sm text-muted">{notes}</p>}
    </section>
  );
}
