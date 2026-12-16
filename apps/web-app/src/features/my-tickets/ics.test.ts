import { expect, it } from "vitest";
import { buildIcs } from "@/features/my-tickets/ics";

const octets = (line: string) => new TextEncoder().encode(line).length;

it("F5-T3 builds an .ics with UTC times, escaped text and folded lines", () => {
  const location = "Kulturhuset på Grünerløkka, Søndre gate 7; bakgården, 0550 Oslo — følg skiltene";
  const ics = buildIcs({
    uid: "TX-48213@billett.example",
    title: "Jazz, blues; more \\ live",
    location,
    description: "Order #TX-48213 · Doors 19:00\nhttps://billett.example/events/winter-light",
    url: "https://billett.example/events/winter-light",
    /* 16:00–23:00 in Oslo on a winter evening (UTC+1). */
    startsAt: "2027-01-30T15:00:00Z",
    endsAt: "2027-01-30T22:00:00Z",
    now: new Date("2026-12-16T09:30:05.123Z"),
  });

  expect(ics.endsWith("\r\n")).toBe(true);
  expect(ics.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
  const lines = ics.slice(0, -2).split("\r\n");
  for (const line of lines) expect(octets(line)).toBeLessThanOrEqual(75);
  expect(lines.some((line) => line.startsWith(" "))).toBe(true);

  const unfolded = ics.replace(/\r\n /g, "").split("\r\n");
  expect(unfolded).toEqual(
    expect.arrayContaining([
      "UID:TX-48213@billett.example",
      "DTSTAMP:20261216T093005Z",
      "DTSTART:20270130T150000Z",
      "DTEND:20270130T220000Z",
      "SUMMARY:Jazz\\, blues\\; more \\\\ live",
      `LOCATION:${location.replace(/,/g, "\\,").replace(/;/g, "\\;")}`,
      "DESCRIPTION:Order #TX-48213 · Doors 19:00\\nhttps://billett.example/events/winter-light",
    ]),
  );
});
