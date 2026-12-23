import { describe, expect, it } from "vitest";
import { formatDate, formatDateTime, formatRange } from "./dates.ts";
import { formatMoney } from "./money.ts";
import { orderRef } from "./order-ref.ts";

const oslo = "Europe/Oslo";
const nbsp = "\u00a0";

describe("format helpers", () => {
  it("F0-T3 formats money in øre as NOK", () => {
    expect(formatMoney({ amount: 39500, currency: "NOK" })).toBe(`NOK${nbsp}395`);
    expect(formatMoney({ amount: 18430000, currency: "NOK" })).toBe(`NOK${nbsp}184${nbsp}300`);
    expect(formatMoney({ amount: 39550, currency: "NOK" })).toBe(`NOK${nbsp}395,50`);
    expect(formatMoney({ amount: 0, currency: "NOK" })).toBe(`NOK${nbsp}0`);
  });

  it("F0-T3 shows dates and times in Europe/Oslo", () => {
    /* Winter UTC+1, summer UTC+2, and 23:30 UTC is already the next day in Oslo. */
    expect(formatDateTime("2027-01-16T18:41:00Z", oslo)).toBe("Sat, Jan 16, 19:41");
    expect(formatDateTime("2027-06-23T19:00:00Z", oslo)).toBe("Wed, Jun 23, 21:00");
    expect(formatDate("2027-01-16T23:30:00Z", oslo)).toBe("Sun, Jan 17");
    expect(formatRange("2027-01-30T17:00:00Z", "2027-02-01T20:00:00Z", oslo)).toBe(
      "Jan 30\u2009\u2013\u2009Feb 1",
    );
    expect(formatRange("2027-01-16T19:00:00Z", "2027-01-16T22:00:00Z", oslo)).toBe("Jan 16");
  });

  it("B6-W8 shortens a real order's UUID to its first 8 characters and keeps mock ids", () => {
    expect(orderRef("a4de37d6-1b2c-4d5e-8f90-123456789abc")).toBe("A4DE37D6");
    expect(orderRef("TX-48213")).toBe("TX-48213");
    expect(orderRef("a4de37d6-not-a-uuid")).toBe("a4de37d6-not-a-uuid");
  });
});
