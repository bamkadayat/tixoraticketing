import Link from "next/link";
import { Check, Ticket } from "lucide-react";
import type { Event } from "@tixora/shared";
import { unavailableReason } from "@/features/event-details/availability";

type GetTicketsProps = { event: Event };

const REASON_ID = "get-tickets-reason";
const base =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-control font-heading text-lg font-bold outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-dark focus-visible:outline-solid";

/* Get tickets links to checkout (Q-018). When tickets can't be bought there is no link: a focusable
   button with aria-disabled keeps it in the tab order, and the visible reason is its description, so
   keyboard and screen reader users hear why (F3-AC1). It has no handler, so activating it does nothing. */
export function GetTickets({ event }: GetTicketsProps) {
  const reason = unavailableReason(event);
  if (reason !== null) {
    return (
      <div className="flex flex-col gap-2">
        <button
          type="button"
          aria-disabled="true"
          aria-describedby={REASON_ID}
          className={`${base} cursor-not-allowed border border-gray-200 bg-gray-50 text-muted`}
        >
          <Ticket className="size-5" aria-hidden="true" />
          Get tickets
        </button>
        <p id={REASON_ID} className="text-center text-sm font-semibold">
          {reason}
        </p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <Link
        href={`/events/${event.slug}/checkout`}
        className={`${base} bg-action text-primary hover:bg-action/85`}
      >
        <Ticket className="size-5" aria-hidden="true" />
        Get tickets
      </Link>
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-muted">
        {["Instant confirmation", "Secure checkout"].map((line) => (
          <li key={line} className="inline-flex items-center gap-1">
            <Check className="size-4" aria-hidden="true" />
            {line}
          </li>
        ))}
      </ul>
    </div>
  );
}
