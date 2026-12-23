import type { Role, User } from "@tixora/shared";
import { describe, expect, it } from "vitest";
import { accountLinks, displayName, signInHref } from "./account.ts";

const labels = (role: Role) => accountLinks(role).map((link) => link.label);

describe("account menu", () => {
  it("B6-W3 lists the pages each role reaches and names a user without a name by email", () => {
    expect(labels("attendee")).toEqual(["My tickets"]);
    expect(labels("organizer")).toEqual(["My tickets", "Organizer dashboard"]);
    expect(labels("owner")).toEqual(["My tickets", "Organizer dashboard", "Operations"]);
    const user: User = { id: "u1", name: "", email: "kari@example.no", role: "attendee", loginMethods: [] };
    expect(displayName(user)).toBe("kari@example.no");
    expect(displayName({ ...user, name: "Kari Nordmann" })).toBe("Kari Nordmann");
  });

  it("B6-W4 Sign in leads back to the current page, and only to a path on this site", () => {
    expect(signInHref("/events", "view=calendar")).toBe("/sign-in?next=%2Fevents%3Fview%3Dcalendar");
    expect(signInHref("/", "")).toBe("/sign-in?next=%2F");
    expect(signInHref("//evil.example", "")).toBe("/sign-in");
    expect(signInHref("/\\evil.example", "")).toBe("/sign-in");
    expect(signInHref("/sign-in", "next=%2Ftickets")).toBe("/sign-in?next=%2Ftickets");
  });
});
