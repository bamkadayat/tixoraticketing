import express, { type Express } from "express";

export function createApp(): Express {
  const app = express();
  app.disable("x-powered-by");

  app.get("/api/v1/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // Q-002: every error uses the shared shape { code, message }.
  app.use((_req, res) => {
    res.status(404).json({ code: "NOT_FOUND", message: "Route not found" });
  });

  return app;
}
