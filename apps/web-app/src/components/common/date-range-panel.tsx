import { useEffect, useRef, useSyncExternalStore } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { PopoverClose } from "@/components/ui/popover";
import { DateRangeFields } from "@/components/common/date-range-fields";
import { quickOptions, quickRange } from "@/components/common/date-range-presets";
import { describeRange, toCalendarDate, type IsoRange } from "@/components/common/date-range-values";
import { useDateRangeDraft } from "@/components/common/use-date-range-draft";

type DateRangePanelProps = { value: IsoRange; onApply: (range: IsoRange) => void };

const wide = "(min-width: 40rem)";
const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(wide);
  query.addEventListener("change", onChange);
  return () => {
    query.removeEventListener("change", onChange);
  };
};

/* Two months side by side from 640 px, one on phones. */
function useMonthCount() {
  return useSyncExternalStore(
    subscribe,
    () => (window.matchMedia(wide).matches ? 2 : 1),
    () => 1,
  );
}

/* The picker's content. Nothing reaches the caller until Apply; Cancel and Escape (the popover) drop
   the draft. */
export function DateRangePanel({ value, onApply }: DateRangePanelProps) {
  const draft = useDateRangeDraft(value);
  const months = useMonthCount();
  const { from, to } = draft.range;
  const today = toCalendarDate(draft.today);
  const root = useRef<HTMLDivElement>(null);

  /* After a refused Apply, focus the first wrong field, once its error is linked to it (R-A11Y-3). */
  useEffect(() => {
    if (draft.refusals > 0) root.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [draft.refusals]);

  return (
    <div ref={root} className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Quick dates">
        {quickOptions.map((option) => (
          <Button
            key={option.value}
            variant="outline"
            className="h-9 rounded-full border-gray-400 px-3 text-sm text-primary"
            onClick={() => {
              draft.fill(quickRange(option.value, draft.today));
            }}
          >
            {option.label}
          </Button>
        ))}
      </div>
      <DateRangeFields texts={draft.texts} errors={draft.errors} onChange={draft.type} />
      <Calendar
        mode="range"
        numberOfMonths={months}
        month={draft.month}
        onMonthChange={draft.setMonth}
        startMonth={today}
        today={today}
        disabled={{ before: today }}
        selected={{
          from: from === undefined ? undefined : toCalendarDate(from),
          to: to === undefined ? undefined : toCalendarDate(to),
        }}
        onSelect={draft.select}
        footer={<span className="sr-only">{`Selected: ${describeRange(draft.range) ?? "none"}`}</span>}
        className="mx-auto"
      />
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="link"
          className="h-11 rounded-control px-1 text-base font-semibold"
          onClick={() => {
            draft.fill({});
          }}
        >
          Reset
        </Button>
        <div className="flex gap-3">
          <PopoverClose asChild>
            <Button
              variant="outline"
              className="h-11 rounded-control border-blue-dark px-5 text-base text-blue-dark"
            >
              Cancel
            </Button>
          </PopoverClose>
          <Button
            className="h-11 rounded-control px-5 text-base font-semibold"
            onClick={() => {
              const range = draft.submit();
              if (range !== null) onApply(range);
            }}
          >
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}
