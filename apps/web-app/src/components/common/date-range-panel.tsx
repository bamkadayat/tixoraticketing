import { useEffect, useRef } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { DateRangeFields } from "@/components/common/date-range-fields";
import { quickOptions, quickRange } from "@/components/common/date-range-presets";
import { describeRange, toCalendarDate, type IsoRange } from "@/components/common/date-range-values";
import { useDateRangeDraft } from "@/components/common/use-date-range-draft";
import { useMediaQuery } from "@/components/common/use-media-query";

type DateRangePanelProps = {
  value: IsoRange;
  /* The quick option ("This weekend") `value` came from; on Apply, the one the range came from, if any. */
  name: string | undefined;
  onApply: (range: IsoRange, name: string | undefined) => void;
  onCancel: () => void;
};

/* The picker's content. Nothing reaches the caller until Apply; Cancel and Escape drop the draft. In a
   height-limited container (the phone sheet) the dates scroll and the buttons stay in view. */
export function DateRangePanel({ value, name, onApply, onCancel }: DateRangePanelProps) {
  const draft = useDateRangeDraft(value, name);
  /* Two months side by side from 768 px, where they fit next to each other; one below. */
  const months = useMediaQuery("(min-width: 48rem)") ? 2 : 1;
  const { from, to } = draft.range;
  const today = toCalendarDate(draft.today);
  const root = useRef<HTMLDivElement>(null);

  /* After a refused Apply, focus the first wrong field, once its error is linked to it (R-A11Y-3). */
  useEffect(() => {
    if (draft.refusals > 0) root.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [draft.refusals]);

  return (
    <div ref={root} className="flex min-h-0 flex-col gap-5">
      {/* The padding keeps focus rings inside the scroll area, which would clip them. */}
      <div className="-m-1 flex min-h-0 flex-col gap-5 overflow-y-auto p-1">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Quick dates">
          {quickOptions.map((option) => (
            <Button
              key={option.value}
              variant="outline"
              className="h-9 rounded-full border-gray-400 px-3 text-sm text-primary"
              onClick={() => {
                draft.fill(quickRange(option.value, draft.today), option.label);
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
      </div>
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
          <Button
            variant="outline"
            className="h-11 rounded-control border-blue-dark px-5 text-base text-blue-dark"
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            className="h-11 rounded-control px-5 text-base font-semibold"
            onClick={() => {
              const range = draft.submit();
              if (range !== null) onApply(range, draft.preset);
            }}
          >
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}
