import express, { type Express } from "express";
import { databaseIsUp, type Db } from "@tixora/db";

export function createApp(db: Db): Express {
  const app = express();
  app.disable("x-powered-by");

  app.get("/api/v1/health", async (_req, res) => {
    if (await databaseIsUp(db)) {
      res.json({ status: "ok", database: "ok" });
    } else {
      res.status(503).json({ status: "error", database: "unreachable" });
    }
  });

  /* Q-002: every error uses the shared shape { code, message }. */
  app.use((_req, res) => {
    res.status(404).json({ code: "NOT_FOUND", message: "Route not found" });
  });

  return app;
}
