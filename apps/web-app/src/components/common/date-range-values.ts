import { TZDate } from "react-day-picker";
import { formatRange } from "@/lib/format";

/* A range of plain days in Europe/Oslo, as ISO dates ("2026-12-23"). */
export type IsoRange = { from?: string; to?: string };
export type FieldErrors = { from?: string; to?: string };

const OSLO = "Europe/Oslo";

/* "23/12/2026" → "2026-12-23"; null for anything that is not a real day. */
export function parseDayMonthYear(text: string): string | null {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text.trim());
  if (match === null) return null;
  const [day, month, year] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  return date.toISOString().slice(0, 10);
}

/* "2026-12-23" → "23/12/2026" */
export function formatDayMonthYear(iso: string): string {
  return iso.split("-").reverse().join("/");
}

/* "Dec 23–31", or null for no range. Plain days are UTC midnights, so they are formatted in UTC. */
export function describeRange({ from, to }: IsoRange): string | null {
  return from === undefined ? null : formatRange(from, to ?? from, "UTC");
}

/* The calendar works in Oslo days, so a day is an Oslo midnight, never the machine's. */
export function toCalendarDate(iso: string): TZDate {
  const [year, month, day] = iso.split("-").map(Number);
  return new TZDate(year ?? 0, (month ?? 1) - 1, day ?? 1, OSLO);
}

function checkDay(text: string, today: string): { day?: string; error?: string } {
  if (text.trim() === "") return {};
  const day = parseDayMonthYear(text);
  if (day === null) return { error: "Enter a real date as DD/MM/YYYY" };
  if (day < today) return { error: "Choose today or a later date" };
  return { day };
}

/* Reads the two text fields: the valid days as a range, and a message for each field that is wrong. */
export function checkFields(fromText: string, toText: string, today: string) {
  const from = checkDay(fromText, today);
  const to = checkDay(toText, today);
  const range: IsoRange = {};
  const errors: FieldErrors = {};
  if (from.day !== undefined) range.from = from.day;
  if (to.day !== undefined) range.to = to.day;
  if (from.error !== undefined) errors.from = from.error;
  if (to.error !== undefined) errors.to = to.error;
  if (range.from !== undefined && range.to !== undefined && range.to < range.from) {
    errors.to = "End date is before the start date";
  }
  if (range.to !== undefined && fromText.trim() === "") errors.from = "Enter a start date";
  return { range, errors };
}
