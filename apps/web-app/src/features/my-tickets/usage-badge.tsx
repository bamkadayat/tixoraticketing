import type { Ticket } from "@tixora/shared";
import { cn } from "@/lib/utils";

type UsageBadgeProps = { tickets: Ticket[] };

/* A past order is "Attended" when any of its tickets was scanned at the door, else "Not used"
   (F5-AC4). Local until ticket statuses get a shared label (requested in the PR, R-CODE-5). */
export function UsageBadge({ tickets }: UsageBadgeProps) {
  const attended = tickets.some((ticket) => ticket.status === "used");
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-control px-2.5 py-1 text-sm font-semibold",
        attended ? "bg-success-soft text-success" : "border border-gray-200 bg-gray-50 text-primary",
      )}
    >
      {attended ? "Attended" : "Not used"}
    </span>
  );
}
