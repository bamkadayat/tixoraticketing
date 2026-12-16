import type { Event } from "@tixora/shared";

type When = Pick<Event, "dates" | "timeZone">;

/* Always in the event's time zone with a 24-hour clock (F3-AC2, Q-006). Local until lib/format has a
   year-aware range and a time-only format (requested in the PR). */
function format(timeZone: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat("en-US", { ...options, timeZone, hourCycle: "h23" });
}

const time = (timeZone: string) => format(timeZone, { hour: "2-digit", minute: "2-digit" });

/* "Sat, Jan 16, 2027" for one date, "Jan 29 – 31, 2027" for several. The range ends on the last
   start, so an evening that ends after midnight doesn't add a day. */
export function dateLine({ dates, timeZone }: When): string {
  const first = new Date(dates[0]?.startsAt ?? "");
  const last = new Date(dates.at(-1)?.startsAt ?? "");
  if (dates.length === 1) {
    return format(timeZone, { weekday: "short", month: "short", day: "numeric", year: "numeric" }).format(
      first,
    );
  }
  return format(timeZone, { month: "short", day: "numeric", year: "numeric" }).formatRange(first, last);
}

/* "Doors 19:00 · 20:00 – 23:00" for one date; "Daily from 18:00" when every evening starts at the same
   time, else "First evening from 18:00". */
export function timeLine({ dates, timeZone }: When): string {
  const clock = time(timeZone);
  const [first] = dates;
  if (first === undefined) return "";
  if (dates.length === 1) {
    const doors = first.doorsAt === undefined ? "" : `Doors ${clock.format(new Date(first.doorsAt))} · `;
    return doors + clock.formatRange(new Date(first.startsAt), new Date(first.endsAt));
  }
  const starts = new Set(dates.map((d) => clock.format(new Date(d.startsAt))));
  const start = clock.format(new Date(first.startsAt));
  return starts.size === 1 ? `Daily from ${start}` : `First evening from ${start}`;
}
