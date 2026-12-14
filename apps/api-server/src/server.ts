import { createDb } from "@tixora/db";
import { createApp } from "./app.ts";

const databaseUrl = process.env["DATABASE_URL"];
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");
}

const port = Number(process.env["PORT"] ?? 4000);
createApp(createDb(databaseUrl)).listen(port, () => {
  console.log(`API listening on port ${String(port)}`);
});
