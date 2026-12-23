"use client";

import { lazy, Suspense, useState } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { describeRange, type IsoRange } from "@/components/common/date-range-values";

/* The calendar (react-day-picker and date-fns) loads on first open, not with the page (R-PERF-4). */
const DateRangePanel = lazy(() =>
  import("@/components/common/date-range-panel").then((module) => ({ default: module.DateRangePanel })),
);

type DateRangePickerProps = {
  /* The field's name, e.g. "Date"; read before the chosen range and used for the panel. */
  label: string;
  /* ISO days in Europe/Oslo, e.g. { from: "2026-12-23", to: "2026-12-31" }. */
  value: IsoRange;
  onChange: (range: IsoRange) => void;
};

/* A trigger that opens quick options, typed dates and a calendar. The value only changes on Apply;
   closing in any other way (Cancel, Escape, clicking outside) keeps it, and focus returns to the trigger. */
export function DateRangePicker({ label, value, onChange }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className="flex h-11 w-full items-center gap-2 rounded-control bg-white px-3 text-base font-medium text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring">
        <CalendarDays aria-hidden className="size-4 shrink-0 text-action" />
        <span className="sr-only">{label}: </span>
        <span className="flex-1 truncate text-left">{describeRange(value) ?? "Any date"}</span>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-blue-dark" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={8}
        aria-label={label}
        className="w-[calc(100vw-1rem)] max-w-max sm:w-auto"
      >
        <Suspense fallback={<p className="p-4 text-muted">Loading calendar…</p>}>
          <DateRangePanel
            value={value}
            onApply={(range) => {
              onChange(range);
              setOpen(false);
            }}
          />
        </Suspense>
      </PopoverContent>
    </Popover>
  );
}
