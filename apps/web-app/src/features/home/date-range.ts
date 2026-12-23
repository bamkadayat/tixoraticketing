/* The hero's quick date options. "any" adds no dates to the Explore URL. */
export const whenOptions = [
  { value: "any", label: "Any date" },
  { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "weekend", label: "This weekend" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
] as const;
export type When = (typeof whenOptions)[number]["value"];
export type DateRange = { from: string; to: string };

const osloDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Oslo" });

/* Plain dates ("2026-12-23") as UTC midnights, so the machine's time zone and DST never move a day. */
const iso = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (date: Date, days: number) => new Date(date.getTime() + days * 86_400_000);

export function isWhen(value: unknown): value is When {
  return whenOptions.some((option) => option.value === value);
}

/* The inclusive `from`/`to` for an option, worked out from today in Oslo, like the API compares them
   (Q-006). "This weekend" is Friday to Sunday, or the rest of it once it has started; "This week" ends
   on Sunday; "This month" ends on the month's last day. */
export function dateRange(when: When, now: Date): DateRange | null {
  const today = new Date(`${osloDay.format(now)}T00:00:00Z`);
  const weekday = today.getUTCDay();
  const sunday = addDays(today, (7 - weekday) % 7);
  switch (when) {
    case "any":
      return null;
    case "today":
      return { from: iso(today), to: iso(today) };
    case "tomorrow":
      return { from: iso(addDays(today, 1)), to: iso(addDays(today, 1)) };
    case "weekend":
      return { from: iso(weekday >= 1 && weekday <= 4 ? addDays(sunday, -2) : today), to: iso(sunday) };
    case "week":
      return { from: iso(today), to: iso(sunday) };
    case "month":
      return {
        from: iso(today),
        to: iso(new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 0))),
      };
  }
}
