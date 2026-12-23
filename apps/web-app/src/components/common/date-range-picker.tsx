"use client";

import { lazy, Suspense, useRef, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DateRangeTrigger } from "@/components/common/date-range-trigger";
import { describeRange, type IsoRange } from "@/components/common/date-range-values";
import { useRoomBelow } from "@/components/common/use-room-below";
import { useMediaQuery } from "@/components/common/use-media-query";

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
  disabled?: boolean;
};

/* The quick option ("This weekend") last applied, and the range it gave. */
type Named = { name: string; range: IsoRange };

/* A trigger that opens quick options, typed dates and a calendar: a popover below the trigger from `sm`,
   a bottom sheet on phones. The value only changes on Apply; closing in any other way (Cancel, Escape,
   clicking outside) keeps it, and focus returns to the trigger. */
export function DateRangePicker({ label, value, onChange, disabled = false }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [named, setNamed] = useState<Named | null>(null);
  /* Tailwind's `sm` (640 px). */
  const wide = useMediaQuery("(min-width: 40rem)");
  const trigger = useRef<HTMLButtonElement>(null);
  const roomBelow = useRoomBelow(trigger);
  const name =
    named !== null && named.range.from === value.from && named.range.to === value.to ? named.name : undefined;
  const text = name ?? describeRange(value) ?? "Any date";
  const button = <DateRangeTrigger ref={trigger} label={label} text={text} disabled={disabled} />;
  const panel = (
    <Suspense fallback={<p className="p-4 text-muted">Loading calendar…</p>}>
      <DateRangePanel
        value={value}
        name={name}
        onApply={(range, applied) => {
          onChange(range);
          setNamed(applied === undefined ? null : { name: applied, range });
          setOpen(false);
        }}
        onCancel={() => {
          setOpen(false);
        }}
      />
    </Suspense>
  );

  if (!wide) {
    return (
      <Sheet open={open && !disabled} onOpenChange={setOpen}>
        <SheetTrigger asChild>{button}</SheetTrigger>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          aria-describedby={undefined}
          className="max-h-[calc(100dvh-1rem)] rounded-t-dialog p-4 motion-reduce:data-open:animate-none motion-reduce:data-closed:animate-none"
        >
          <SheetTitle className="font-heading text-lg font-bold text-primary">{label}</SheetTitle>
          {panel}
        </SheetContent>
      </Sheet>
    );
  }
  return (
    <Popover open={open && !disabled} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{button}</PopoverTrigger>
      <PopoverContent
        ref={roomBelow}
        align="start"
        collisionPadding={8}
        aria-label={label}
        className="max-h-(--radix-popover-content-available-height) overflow-y-auto"
      >
        {panel}
      </PopoverContent>
    </Popover>
  );
}
