import { randomUUID } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";
import { createStripe, type Payments } from "../modules/payments/stripe.ts";

type Params = Record<string, string>;
export type LineItem = { name: string; currency: string; unitAmount: number; quantity: number };

const WEB_ORIGIN = "http://localhost:3004";
/* A dummy secret: tests sign their own webhook payloads with it. */
export const TEST_WEBHOOK_SECRET = "whsec_test_dummy_not_a_real_secret";
/* The test client gives up after this long; a stalled answer takes longer. */
const CLIENT_TIMEOUT_MS = 1_000;

/* For tests that never pay: a real client that is never called. */
export const unusedPayments = (): Payments => ({
  stripe: createStripe("sk_test_unused"),
  webOrigin: WEB_ORIGIN,
  webhookSecret: TEST_WEBHOOK_SECRET,
});

/* Stripe at the HTTP boundary (B3): the real SDK talks to this server, which makes Checkout sessions and
   honours Idempotency-Key the way Stripe does: the same key and parameters get the saved session, other
   parameters get an error. `timeOutNext` makes the session but answers only after the client gave up. */
export async function startFakeStripe() {
  const sessions: Params[] = [];
  const saved = new Map<string, { body: string; json: string }>();
  let stall = false;

  async function handle(req: IncomingMessage, res: ServerResponse) {
    let body = "";
    for await (const chunk of req) body += String(chunk);
    const key = req.headers["idempotency-key"];
    const params = Object.fromEntries(new URLSearchParams(body));
    let entry = typeof key === "string" ? saved.get(key) : undefined;
    if (entry !== undefined && entry.body !== body) {
      const error = { type: "idempotency_error", message: "Keys can only be used with the same parameters" };
      res.writeHead(400, { "Content-Type": "application/json" }).end(JSON.stringify({ error }));
      return;
    }
    if (entry === undefined) {
      sessions.push(params);
      const id = `cs_test_${randomUUID()}`;
      const url = `https://checkout.stripe.test/c/pay/${id}`;
      entry = {
        body,
        json: JSON.stringify({
          id,
          object: "checkout.session",
          url,
          expires_at: Number(params["expires_at"]),
        }),
      };
      if (typeof key === "string") saved.set(key, entry);
    }
    if (stall) {
      stall = false;
      await sleep(CLIENT_TIMEOUT_MS * 2);
    }
    res.writeHead(200, { "Content-Type": "application/json" }).end(entry.json);
  }

  const server = createServer((req, res) => void handle(req, res));
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  const stripe = createStripe("sk_test_fake", {
    host: "127.0.0.1",
    port,
    protocol: "http",
    maxNetworkRetries: 0,
    timeout: CLIENT_TIMEOUT_MS,
  });

  const sessionsFor = (orderId: string) => sessions.filter((s) => s["client_reference_id"] === orderId);
  const lineItems = (session: Params): LineItem[] =>
    Array.from({ length: Object.keys(session).filter((k) => k.endsWith("[quantity]")).length }, (_, i) => ({
      name: session[`line_items[${String(i)}][price_data][product_data][name]`] ?? "",
      currency: session[`line_items[${String(i)}][price_data][currency]`] ?? "",
      unitAmount: Number(session[`line_items[${String(i)}][price_data][unit_amount]`]),
      quantity: Number(session[`line_items[${String(i)}][quantity]`]),
    }));

  return {
    payments: { stripe, webOrigin: WEB_ORIGIN, webhookSecret: TEST_WEBHOOK_SECRET } satisfies Payments,
    sessionsFor,
    lineItems,
    timeOutNext: () => {
      stall = true;
    },
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => {
          resolve();
        });
      }),
  };
}
