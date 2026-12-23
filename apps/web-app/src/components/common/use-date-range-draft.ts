import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { osloDay } from "@/lib/format";
import {
  checkFields,
  formatDayMonthYear,
  parseDayMonthYear,
  toCalendarDate,
  type IsoRange,
} from "@/components/common/date-range-values";

type Field = "from" | "to";

const toTexts = (range: IsoRange) => ({
  from: range.from === undefined ? "" : formatDayMonthYear(range.from),
  to: range.to === undefined ? "" : formatDayMonthYear(range.to),
});

/* The panel's unsaved range. The two text fields are the single source: the calendar shows their valid
   days and writes back into them. Errors appear on Apply, not when a field is left: a message appearing
   on blur would move Apply away from under the pointer between mouse down and up, and swallow the click. */
export function useDateRangeDraft(value: IsoRange) {
  const [today] = useState(() => osloDay(new Date()));
  const [texts, setTexts] = useState(() => toTexts(value));
  const [refusals, setRefusals] = useState(0);
  const [month, setMonth] = useState<Date>(() => toCalendarDate(value.from ?? today));
  const { range, errors } = checkFields(texts.from, texts.to, today);

  const fill = (next: IsoRange) => {
    setTexts(toTexts(next));
    setRefusals(0);
  };

  return {
    today,
    texts,
    range,
    errors: refusals > 0 ? errors : {},
    refusals,
    month,
    setMonth,
    fill: (next: IsoRange) => {
      fill(next);
      if (next.from !== undefined) setMonth(toCalendarDate(next.from));
    },
    select: (selected: DateRange | undefined) => {
      const next: IsoRange = {};
      if (selected?.from !== undefined) next.from = osloDay(selected.from);
      if (selected?.to !== undefined) next.to = osloDay(selected.to);
      fill(next);
    },
    type: (field: Field, text: string) => {
      setTexts((current) => ({ ...current, [field]: text }));
      const day = parseDayMonthYear(text);
      if (field === "from" && day !== null && day >= today) setMonth(toCalendarDate(day));
    },
    /* The range to apply, or null after showing what is wrong; `refusals` counts the refused tries. */
    submit: (): IsoRange | null => {
      if (errors.from === undefined && errors.to === undefined) return range;
      setRefusals((count) => count + 1);
      return null;
    },
  };
}
