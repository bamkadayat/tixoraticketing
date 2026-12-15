import type { Event } from "@tixora/shared";

/* The calendar works in plain dates ("2027-01-17"), never in instants, so DST never moves a day. Events
   are placed on their day in Oslo, as the API compares `from` and `to` (Q-006). */
export type CalendarMonth = { year: number; month: number };
export type CalendarChip = { key: string; title: string; href: string };
export type CalendarDay = {
  day: number;
  /* "January 17, 2 events" (F2-AC4) */
  label: string;
  /* "Sat, January 16", for the phone agenda */
  heading: string;
  today: boolean;
  chips: CalendarChip[];
};

const osloDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Oslo" });
const monthName = new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" });
const dayName = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
const weekdayName = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

const pad = (n: number) => String(n).padStart(2, "0");
const utc = (m: CalendarMonth, day: number) => new Date(Date.UTC(m.year, m.month - 1, day));
const daysIn = (m: CalendarMonth) => utc({ year: m.year, month: m.month + 1 }, 0).getUTCDate();

/* "2027-01-17" in Oslo (a local copy until lib/format has one). */
export const osloDayKey = (time: string | Date): string => osloDay.format(new Date(time));

/* The month of `from` (F2-AC1), or the current month in Oslo. */
export function visibleMonth(from: string | undefined, now: Date): CalendarMonth {
  const key = from ?? osloDayKey(now);
  return { year: Number(key.slice(0, 4)), month: Number(key.slice(5, 7)) };
}

export function shiftMonth(m: CalendarMonth, by: number): CalendarMonth {
  const first = utc(m, 1);
  first.setUTCMonth(first.getUTCMonth() + by);
  return { year: first.getUTCFullYear(), month: first.getUTCMonth() + 1 };
}

export function monthRange(m: CalendarMonth): { from: string; to: string } {
  const prefix = `${String(m.year)}-${pad(m.month)}`;
  return { from: `${prefix}-01`, to: `${prefix}-${pad(daysIn(m))}` };
}

export const monthLabel = (m: CalendarMonth) => ({
  month: monthName.format(utc(m, 1)),
  year: String(m.year),
});

function chipsByDay(items: Event[], m: CalendarMonth): Map<number, CalendarChip[]> {
  const prefix = monthRange(m).from.slice(0, 8);
  const starts = items.flatMap((event) =>
    event.dates.map((date) => ({ event, date, key: osloDayKey(date.startsAt) })),
  );
  const byDay = new Map<number, CalendarChip[]>();
  for (const { event, date, key } of starts.sort((a, b) => a.date.startsAt.localeCompare(b.date.startsAt))) {
    if (!key.startsWith(prefix)) continue;
    const day = Number(key.slice(8));
    const chip = { key: date.id, title: event.title, href: `/events/${event.slug}` };
    byDay.set(day, [...(byDay.get(day) ?? []), chip]);
  }
  return byDay;
}

/* Every day of the month, in weeks that start on Monday (F2-AC4). `null` pads the first and last week. */
export function buildMonth(items: Event[], m: CalendarMonth, todayKey: string) {
  const byDay = chipsByDay(items, m);
  const days = Array.from({ length: daysIn(m) }, (_, i): CalendarDay => {
    const day = i + 1;
    const chips = byDay.get(day) ?? [];
    const today = todayKey === `${monthRange(m).from.slice(0, 8)}${pad(day)}`;
    const count =
      chips.length === 0 ? "no events" : `${String(chips.length)} ${chips.length === 1 ? "event" : "events"}`;
    const name = dayName.format(utc(m, day));
    return {
      day,
      label: `${name}, ${today ? "today, " : ""}${count}`,
      heading: weekdayName.format(utc(m, day)),
      today,
      chips,
    };
  });
  const lead = (utc(m, 1).getUTCDay() + 6) % 7;
  const cells = [...Array<null>(lead).fill(null), ...days];
  const weeks: (CalendarDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    const week = cells.slice(i, i + 7);
    weeks.push([...week, ...Array<null>(7 - week.length).fill(null)]);
  }
  return { days, weeks };
}
