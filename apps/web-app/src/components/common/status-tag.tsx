import type { EventStatus, OrderStatus } from "@tixora/shared";
import { cn } from "@/lib/utils";
import { eventStatusLabel, orderStatusLabel, type EventBadge } from "@/lib/format";

type Status = EventStatus | OrderStatus | EventBadge;
type Tone = "success" | "warning" | "danger" | "info" | "neutral" | "dark";

/* Every tone has a word and measures at least 5:1 (R-A11Y-4, R-A11Y-5). "info" is blue-dark on
   white: the mockup's blue-dark on mist-light measures 4.45:1. */
const tones: Record<Tone, string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  info: "border border-mist bg-white text-blue-dark",
  neutral: "border border-gray-200 bg-gray-50 text-primary",
  dark: "bg-primary text-white",
};

const toneOf: Record<Status, Tone> = {
  on_sale: "success",
  confirmed: "success",
  paid: "success",
  "Few left": "warning",
  pending_payment: "warning",
  paused: "warning",
  failed: "danger",
  sold_out: "dark",
  scheduled: "info",
  New: "info",
  draft: "neutral",
  ended: "neutral",
  expired: "neutral",
};

const eventStatuses = new Set<string>(["draft", "scheduled", "on_sale", "paused", "sold_out", "ended"]);

function labelOf(status: Status): string {
  if (status === "Few left" || status === "New") return status;
  return eventStatuses.has(status)
    ? eventStatusLabel(status as EventStatus)
    : orderStatusLabel(status as OrderStatus);
}

type StatusTagProps = { status: Status; className?: string };

export function StatusTag({ status, className }: StatusTagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-control px-2.5 py-1 text-xs font-semibold",
        tones[toneOf[status]],
        className,
      )}
    >
      {labelOf(status)}
    </span>
  );
}
