/* Times are stored as UTC and always shown in the event's time zone (Q-006), with a 24-hour clock. */

const formats = new Map<string, Intl.DateTimeFormat>();

function format(timeZone: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${timeZone}|${JSON.stringify(options)}`;
  let found = formats.get(key);
  if (found === undefined) {
    found = new Intl.DateTimeFormat("en-US", { ...options, timeZone, hourCycle: "h23" });
    formats.set(key, found);
  }
  return found;
}

/* "Sat, Jan 16" */
export function formatDate(iso: string, timeZone: string): string {
  return format(timeZone, { weekday: "short", month: "short", day: "numeric" }).format(new Date(iso));
}

/* "Sat, Jan 16, 19:41" */
export function formatDateTime(iso: string, timeZone: string): string {
  const options = {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  } as const;
  return format(timeZone, options).format(new Date(iso));
}

/* "Jan 16" for one day, "Jan 29–31" in one month, "Jan 30–Feb 1" across months (mockup 09). */
export function formatRange(startIso: string, endIso: string, timeZone: string): string {
  return format(timeZone, { month: "short", day: "numeric" }).formatRange(
    new Date(startIso),
    new Date(endIso),
  );
}

const osloCalendarDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Oslo" });

/* The day in Oslo as "2026-12-23", whatever the machine's time zone ("sv-SE" writes ISO dates). */
export function osloDay(date: Date): string {
  return osloCalendarDay.format(date);
}
