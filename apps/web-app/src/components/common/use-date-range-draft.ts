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
   on blur would move Apply away from under the pointer between mouse down and up, and swallow the click.
   `preset` is the quick option the range came from, until the range is changed another way. */
export function useDateRangeDraft(value: IsoRange, name: string | undefined) {
  const [today] = useState(() => osloDay(new Date()));
  const [texts, setTexts] = useState(() => toTexts(value));
  const [refusals, setRefusals] = useState(0);
  const [preset, setPreset] = useState(name);
  const [month, setMonth] = useState<Date>(() => toCalendarDate(value.from ?? today));
  const { range, errors } = checkFields(texts.from, texts.to, today);

  const fill = (next: IsoRange, name?: string) => {
    setTexts(toTexts(next));
    setRefusals(0);
    setPreset(name);
  };

  return {
    today,
    texts,
    range,
    errors: refusals > 0 ? errors : {},
    refusals,
    preset,
    month,
    setMonth,
    fill: (next: IsoRange, name?: string) => {
      fill(next, name);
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
      setPreset(undefined);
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
