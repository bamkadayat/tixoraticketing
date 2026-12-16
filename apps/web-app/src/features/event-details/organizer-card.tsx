import type { Organizer } from "@tixora/shared";
import { VerifiedBadge } from "@/components/common/verified-badge";
import { sectionCard } from "@/features/event-details/section-styles";

type OrganizerCardProps = { organizer: Organizer };

/* "Nordlys Events" → "NE". */
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

/* Mockup 04's organizer card. Ratings and "going" counts are left out (Q-028); the badge shows only when
   the owner has verified the organizer (Q-035). */
export function OrganizerCard({ organizer }: OrganizerCardProps) {
  return (
    <section aria-labelledby="organizer-heading" className={sectionCard}>
      <h2 id="organizer-heading" className="text-sm font-semibold tracking-widest text-muted uppercase">
        Organizer
      </h2>
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="inline-flex size-14 shrink-0 items-center justify-center rounded-full bg-action font-heading text-lg font-bold text-primary"
        >
          {initials(organizer.name)}
        </span>
        <div className="flex flex-col items-start gap-1.5">
          <p className="font-heading text-xl font-bold text-primary">{organizer.name}</p>
          {organizer.verified ? <VerifiedBadge /> : null}
        </div>
      </div>
    </section>
  );
}
