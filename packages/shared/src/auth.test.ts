import { describe, expect, it } from "vitest";
import { becomeOrganizerRequestSchema, demoSignInRequestSchema, emailSignInRequestSchema } from "./auth.ts";

const email = "kari@example.no";
const nextOk = (next: string) => emailSignInRequestSchema.safeParse({ email, next }).success;

describe("sign-in contract", () => {
  it("B6-AC4 emailSignInRequestSchema accepts only a relative path on the web app as next", () => {
    expect(emailSignInRequestSchema.safeParse({ email }).success).toBe(true);
    expect(nextOk("/events/jazz-night?date=d1#tickets")).toBe(true);
    expect(nextOk("https://evil.example/tickets")).toBe(false);
    expect(nextOk("//evil.example")).toBe(false);
    expect(nextOk("/\\evil.example")).toBe(false);
    expect(nextOk("/\t/evil.example")).toBe(false);
    expect(nextOk("tickets")).toBe(false);
    expect(emailSignInRequestSchema.safeParse({ email: "not-an-email" }).success).toBe(false);
  });

  it("B6-AC7 demoSignInRequestSchema accepts only the three roles", () => {
    expect(demoSignInRequestSchema.safeParse({ role: "organizer" }).success).toBe(true);
    expect(demoSignInRequestSchema.safeParse({ role: "admin" }).success).toBe(false);
  });

  it("B6-AC5 becomeOrganizerRequestSchema needs an organizer name", () => {
    expect(becomeOrganizerRequestSchema.safeParse({ name: "Nordlys Events" }).success).toBe(true);
    expect(becomeOrganizerRequestSchema.safeParse({ name: "   " }).success).toBe(false);
  });
});
