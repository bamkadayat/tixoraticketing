/* The quick options next to the calendar. Same rules as the home hero's options (features/home/date-range.ts),
   which can switch to these later: "This weekend" is Friday to Sunday, or the rest of it once it has started;
   "This week" ends on Sunday; "This month" ends on the month's last day. */
export const quickOptions = [
  { value: "today", label: "Today" },
  { value: "tomorrow", label: "Tomorrow" },
  { value: "weekend", label: "This weekend" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
] as const;
type QuickOption = (typeof quickOptions)[number]["value"];

/* Plain days as UTC midnights, so the machine's time zone and DST never move a day. */
const iso = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (date: Date, days: number) => new Date(date.getTime() + days * 86_400_000);

/* `today` is the Oslo day as "2026-12-23". */
export function quickRange(option: QuickOption, today: string): { from: string; to: string } {
  const start = new Date(`${today}T00:00:00Z`);
  const weekday = start.getUTCDay();
  const sunday = addDays(start, (7 - weekday) % 7);
  switch (option) {
    case "today":
      return { from: today, to: today };
    case "tomorrow":
      return { from: iso(addDays(start, 1)), to: iso(addDays(start, 1)) };
    case "weekend":
      return { from: iso(weekday >= 1 && weekday <= 4 ? addDays(sunday, -2) : start), to: iso(sunday) };
    case "week":
      return { from: today, to: iso(sunday) };
    case "month":
      return {
        from: today,
        to: iso(new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0))),
      };
  }
}
