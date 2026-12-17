import Stripe from "stripe";

/* The API version the stripe package is built for; pinned so Stripe's changes arrive only with an upgrade. */
const API_VERSION = "2026-11-18.endive";

/* webhookSecret checks that a webhook really comes from Stripe (ADR-003). */
export type Payments = { stripe: Stripe; webOrigin: string; webhookSecret: string };

/* Q-048: test mode only. A live key (sk_live_, rk_live_) never starts the API. */
export function createStripe(secretKey: string, config: Stripe.StripeConfig = {}): Stripe {
  if (!/^(sk|rk)_test_/.test(secretKey)) {
    throw new Error("STRIPE_SECRET_KEY must be a test-mode key (sk_test_ or rk_test_).");
  }
  return new Stripe(secretKey, { maxNetworkRetries: 2, timeout: 10_000, ...config, apiVersion: API_VERSION });
}
