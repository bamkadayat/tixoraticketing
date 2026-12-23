import express, { type Express } from "express";
import { databaseIsUp, type Db } from "@tixora/db";
import { errorHandler, routeNotFound } from "./middleware/errors.ts";
import { requestId } from "./middleware/request-id.ts";
import { sameOriginWrites } from "./modules/auth/origin.ts";
import { demoRouter } from "./modules/auth/demo.ts";
import { emailLinkRouter, type EmailLinkSettings } from "./modules/auth/email-link.ts";
import { googleRouter, type GoogleSettings } from "./modules/auth/google.ts";
import { authRouter } from "./modules/auth/routes.ts";
import { eventsRouter } from "./modules/events/routes.ts";
import { holdsRouter } from "./modules/holds/routes.ts";
import { meRouter } from "./modules/me/routes.ts";
import { ordersRouter } from "./modules/orders/routes.ts";
import type { Payments } from "./modules/payments/stripe.ts";
import { stripeWebhook } from "./modules/payments/webhooks/route.ts";

/* APP_VERSION is the deployed commit; the deploy smoke test waits for it. */
const version = process.env["APP_VERSION"] ?? "dev";

/* origins: where cookie-authenticated writes may come from (B6 item 9). demoSignIn: DEMO_SIGN_IN (Q-053).
   google is null without its settings; Google sign-in then answers "unavailable" (B6 item 5). */
export type AuthSettings = EmailLinkSettings & {
  origins: readonly string[];
  demoSignIn: boolean;
  google: GoogleSettings | null;
};

export function createApp(db: Db, payments: Payments, auth: AuthSettings): Express {
  const app = express();
  app.disable("x-powered-by");
  /* Azure App Service has one proxy, its front end, in front of the API ("Detect HTTPS session" in Azure's
     Node.js guide), so req.ip is the client it saw, not an address the client wrote (B6 item 9). */
  app.set("trust proxy", 1);
  app.use(requestId);
  /* Stripe signs the raw body, so this route reads it before any JSON parsing (ADR-003). */
  app.post(
    "/api/v1/webhooks/stripe",
    express.raw({ type: "application/json", limit: "1mb" }),
    stripeWebhook(db, payments),
  );
  app.use(express.json({ limit: "16kb" }));
  /* After the webhook on purpose: Stripe sends no Origin and no cookie, and its signature is its check. */
  app.use(sameOriginWrites(auth.origins));

  app.get("/api/v1/health", async (_req, res) => {
    if (await databaseIsUp(db)) {
      res.json({ status: "ok", database: "ok", version });
    } else {
      res.status(503).json({ status: "error", database: "unreachable", version });
    }
  });

  app.use("/api/v1", authRouter(db, auth.cookie));
  app.use("/api/v1", emailLinkRouter(db, auth));
  app.use("/api/v1", googleRouter(db, auth));
  if (auth.demoSignIn) app.use("/api/v1", demoRouter(db, auth.cookie, auth.proxySecret));
  app.use("/api/v1", meRouter(db, auth.cookie));
  app.use("/api/v1", eventsRouter(db));
  app.use("/api/v1", holdsRouter(db));
  app.use("/api/v1", ordersRouter(db, payments));

  /* Q-002: every error uses the shared shape { code, message, details? }. */
  app.use(routeNotFound);
  app.use(errorHandler);

  return app;
}
