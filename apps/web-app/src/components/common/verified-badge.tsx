import { Check } from "lucide-react";

/* Shown for organizers the owner has reviewed and approved (Q-035; F3, F6). */
export function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-control bg-success-soft px-2.5 py-1 text-sm font-semibold text-success">
      <Check className="size-4" aria-hidden="true" />
      Verified organizer
    </span>
  );
}
