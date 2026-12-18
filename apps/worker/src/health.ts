import { createServer, type Server } from "node:http";
import { databaseIsUp, type Db } from "@tixora/db";

/* APP_VERSION is the deployed commit; the deploy smoke test waits for it. */
const version = process.env["APP_VERSION"] ?? "dev";

/* ADR-006: App Service checks that the container answers HTTP, so the worker serves GET /health. */
export function serveHealth(db: Db, port: number): Server {
  const server = createServer((req, res) => {
    if (req.method !== "GET" || req.url !== "/health") {
      res.writeHead(404).end();
      return;
    }
    void databaseIsUp(db).then((up) => {
      res
        .writeHead(up ? 200 : 503, { "Content-Type": "application/json" })
        .end(JSON.stringify({ status: up ? "ok" : "error", database: up ? "ok" : "unreachable", version }));
    });
  });
  return server.listen(port);
}
