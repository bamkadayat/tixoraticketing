import type { ComponentProps } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";

type DateRangeTriggerProps = ComponentProps<"button"> & { label: string; text: string };

/* The picker's field. Radix passes its state and handlers through `props` (asChild). */
export function DateRangeTrigger({ label, text, ...props }: DateRangeTriggerProps) {
  return (
    <button
      type="button"
      className="flex h-11 w-full items-center gap-2 rounded-control bg-white px-3 text-base font-medium text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
      {...props}
    >
      <CalendarDays aria-hidden className="size-4 shrink-0 text-action" />
      <span className="sr-only">{label}: </span>
      <span className="flex-1 truncate text-left">{text}</span>
      <ChevronDown aria-hidden className="size-4 shrink-0 text-blue-dark" />
    </button>
  );
}
