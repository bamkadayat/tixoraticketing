import { describe, expect, it } from "vitest";
import { osloDay } from "@/lib/format";
import { quickOptions, quickRange } from "@/components/common/date-range-presets";

/* Every quick option at a moment, as "from..to", with today taken in Oslo as the picker does. */
const ranges = (now: string) => {
  const today = osloDay(new Date(now));
  return Object.fromEntries(
    quickOptions.map(({ value }) => {
      const range = quickRange(value, today);
      return [value, `${range.from}..${range.to}`];
    }),
  );
};

describe("quickRange", () => {
  it("F0-T12 works out the quick options from today in Oslo", () => {
    /* Wednesday */
    expect(ranges("2026-12-23T12:00:00Z")).toEqual({
      today: "2026-12-23..2026-12-23",
      tomorrow: "2026-12-24..2026-12-24",
      weekend: "2026-12-25..2026-12-27",
      week: "2026-12-23..2026-12-27",
      month: "2026-12-23..2026-12-31",
    });
    /* Friday, Saturday and Sunday: the rest of the weekend */
    expect(ranges("2026-12-25T12:00:00Z").weekend).toBe("2026-12-25..2026-12-27");
    expect(ranges("2026-12-26T12:00:00Z")).toMatchObject({
      weekend: "2026-12-26..2026-12-27",
      week: "2026-12-26..2026-12-27",
    });
    expect(ranges("2026-12-27T12:00:00Z")).toMatchObject({
      tomorrow: "2026-12-28..2026-12-28",
      weekend: "2026-12-27..2026-12-27",
      week: "2026-12-27..2026-12-27",
    });
    /* 00:30 in Oslo on the last day of the month (still the 30th in UTC), a Thursday */
    expect(ranges("2026-12-30T23:30:00Z")).toMatchObject({
      today: "2026-12-31..2026-12-31",
      tomorrow: "2027-01-01..2027-01-01",
      weekend: "2027-01-01..2027-01-03",
      month: "2026-12-31..2026-12-31",
    });
    /* Clocks go forward on Sunday 28 March 2027: 00:30 in Oslo on either side of the change */
    expect(ranges("2027-03-27T23:30:00Z")).toMatchObject({
      today: "2027-03-28..2027-03-28",
      weekend: "2027-03-28..2027-03-28",
    });
    expect(ranges("2027-03-28T22:30:00Z")).toMatchObject({
      today: "2027-03-29..2027-03-29",
      weekend: "2027-04-02..2027-04-04",
      week: "2027-03-29..2027-04-04",
      month: "2027-03-29..2027-03-31",
    });
  });
});
