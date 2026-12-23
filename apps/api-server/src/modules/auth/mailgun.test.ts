import { randomUUID } from "node:crypto";
import request from "supertest";
import { afterAll, expect, it, vi } from "vitest";
import { createApp } from "../../app.ts";
import { testAuth } from "../../test/auth-settings.ts";
import { testDb } from "../../test/database.ts";
import { fakeMailgun, TEST_MAILGUN } from "../../test/fake-mailgun.ts";
import { unusedPayments } from "../../test/fake-stripe.ts";
import { mailgunSender } from "./mailgun.ts";

const db = testDb();
const email = `t-${randomUUID().slice(0, 8)}@example.no`;
const LINK = "http://localhost:4000/api/v1/auth/email/verify?token=abc";

afterAll(async () => {
  await db.magicLinkToken.deleteMany({ where: { email } });
  await db.$disconnect();
});

it("B6 item 4 the Mailgun request goes to the region's host with the key and a plain email with the link", async () => {
  const mailgun = fakeMailgun();
  await mailgunSender(TEST_MAILGUN, mailgun.fetcher)("ada@example.no", LINK);
  await mailgunSender({ ...TEST_MAILGUN, region: "us" }, mailgun.fetcher)("ada@example.no", LINK);

  expect(mailgun.sent.map((s) => s.url)).toEqual([
    "https://api.eu.mailgun.net/v3/mg.example.no/messages",
    "https://api.mailgun.net/v3/mg.example.no/messages",
  ]);
  const [eu] = mailgun.sent;
  expect(eu?.method).toBe("POST");
  expect(eu?.authorization).toBe(`Basic ${Buffer.from("api:test-key-not-real").toString("base64")}`);
  expect(eu?.form.get("from")).toBe(TEST_MAILGUN.from);
  expect(eu?.form.get("to")).toBe("ada@example.no");
  expect(eu?.form.get("subject")).toBe("Your Tixora sign-in link");
  expect(eu?.form.get("o:tracking")).toBe("no");
  expect(eu?.form.get("html")).toBeNull();
  const text = eu?.form.get("text") ?? "";
  expect(text).toContain(LINK);
  expect(text).toMatch(/15 minutes/);
  expect(text).toMatch(/only once/);
  expect(text).toMatch(/didn't ask to sign in, ignore/);
});

it("B6 item 4 a Mailgun failure still answers 204 and logs the error without the address or link", async () => {
  const mailgun = fakeMailgun(500);
  const app = createApp(db, unusedPayments(), {
    ...testAuth(),
    sendLink: mailgunSender(TEST_MAILGUN, mailgun.fetcher),
  });
  const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);

  const res = await request(app).post("/api/v1/auth/email").send({ email });
  expect(res.status).toBe(204);
  expect(mailgun.sent).toHaveLength(1);
  expect(logged).toHaveBeenCalledOnce();
  const line = String(logged.mock.calls[0]?.[0]);
  expect(JSON.parse(line)).toMatchObject({ level: "error", error: "mail", message: "Mailgun answered 500" });
  expect(line).not.toContain(email);
  expect(line).not.toContain(mailgun.tokenFor(email));
  logged.mockRestore();
});
