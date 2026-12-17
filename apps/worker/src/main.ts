import { setTimeout as sleep } from "node:timers/promises";
import { createDb, releaseExpiredBatch } from "@tixora/db";

/* Q-044, B2-AC3: every minute, expired holds go back on sale in batches, so stock returns even when nobody
   reads the event. Reads and new holds release lazily in between. */
const SWEEP_INTERVAL_MS = 60_000;
const BATCH_SIZE = 500;

const databaseUrl = process.env["DATABASE_URL"];
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");
}
const db = createDb(databaseUrl);

/* SIGTERM (a deploy) or Ctrl+C: the running batch finishes, then the worker disconnects and exits. */
const stop = new AbortController();
process.once("SIGTERM", () => {
  stop.abort();
});
process.once("SIGINT", () => {
  stop.abort();
});

const log = (level: "info" | "error", message: string, fields: object = {}) => {
  const line = JSON.stringify({ level, job: "release-holds", message, ...fields });
  if (level === "error") console.error(line);
  else console.log(line);
};

/* Full batches mean more may be waiting, so the sweep goes on until a batch comes back short. */
async function sweep() {
  let total = 0;
  let released = BATCH_SIZE;
  while (released === BATCH_SIZE && !stop.signal.aborted) {
    released = await releaseExpiredBatch(db, BATCH_SIZE);
    total += released;
  }
  if (total > 0) log("info", "Released expired holds", { holds: total });
}

log("info", "Worker started", { intervalMs: SWEEP_INTERVAL_MS, batchSize: BATCH_SIZE });
while (!stop.signal.aborted) {
  try {
    await sweep();
  } catch (err) {
    /* A failed sweep is retried on the next tick; reads keep releasing lazily meanwhile. */
    const error = err instanceof Error ? err : new Error(String(err));
    log("error", error.message, { error: error.name });
  }
  await sleep(SWEEP_INTERVAL_MS, undefined, { signal: stop.signal }).catch(() => undefined);
}
await db.$disconnect();
log("info", "Worker stopped");
