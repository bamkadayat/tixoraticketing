import express, { type Express } from "express";
import { databaseIsUp, type Db } from "@tixora/db";
import { errorHandler, routeNotFound } from "./middleware/errors.ts";
import { requestId } from "./middleware/request-id.ts";
import { eventsRouter } from "./modules/events/routes.ts";
import { holdsRouter } from "./modules/holds/routes.ts";
import { ordersRouter } from "./modules/orders/routes.ts";
import type { Payments } from "./modules/payments/stripe.ts";

/* APP_VERSION is the deployed commit; the deploy smoke test waits for it. */
const version = process.env["APP_VERSION"] ?? "dev";

export function createApp(db: Db, payments: Payments): Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(requestId);
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/v1/health", async (_req, res) => {
    if (await databaseIsUp(db)) {
      res.json({ status: "ok", database: "ok", version });
    } else {
      res.status(503).json({ status: "error", database: "unreachable", version });
    }
  });

  app.use("/api/v1", eventsRouter(db));
  app.use("/api/v1", holdsRouter(db));
  app.use("/api/v1", ordersRouter(db, payments));

  /* Q-002: every error uses the shared shape { code, message, details? }. */
  app.use(routeNotFound);
  app.use(errorHandler);

  return app;
}
