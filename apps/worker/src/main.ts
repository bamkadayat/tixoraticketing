import { setTimeout as sleep } from "node:timers/promises";
import { createDb, releaseExpiredBatch } from "@tixora/db";
import { serveHealth } from "./health.ts";
import { runDueJobs } from "./jobs/run-jobs.ts";
import { log } from "./log.ts";
import { createStripe } from "./stripe.ts";

/* Q-044: jobs from the outbox every 5 seconds; and every minute, expired holds go back on sale in batches
   (B2-AC3), so stock returns even when nobody reads the event. */
const JOB_INTERVAL_MS = 5_000;
const SWEEP_INTERVAL_MS = 60_000;
const BATCH_SIZE = 500;

const databaseUrl = process.env["DATABASE_URL"];
if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");
}
const stripeSecretKey = process.env["STRIPE_SECRET_KEY"];
if (!stripeSecretKey) {
  throw new Error("STRIPE_SECRET_KEY is not set. Copy .env.example to .env.");
}
const stripe = createStripe(stripeSecretKey);
const db = createDb(databaseUrl);
const health = serveHealth(db, Number(process.env["PORT"] ?? 4001));

/* SIGTERM (a deploy) or Ctrl+C: the running work finishes, then the worker disconnects and exits. */
const stop = new AbortController();
process.once("SIGTERM", () => {
  stop.abort();
});
process.once("SIGINT", () => {
  stop.abort();
});

/* Full batches mean more may be waiting, so the sweep goes on until a batch comes back short. */
async function sweep() {
  let total = 0;
  let released = BATCH_SIZE;
  while (released === BATCH_SIZE && !stop.signal.aborted) {
    released = await releaseExpiredBatch(db, BATCH_SIZE);
    total += released;
  }
  if (total > 0) log("info", "release-holds", "Released expired holds", { holds: total });
}

/* A failed round is tried again on the next tick; reads keep releasing holds lazily meanwhile. */
async function safely(job: string, work: () => Promise<void>) {
  try {
    await work();
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err));
    log("error", job, error.message, { error: error.name });
  }
}

log("info", "worker", "Worker started", {
  jobIntervalMs: JOB_INTERVAL_MS,
  sweepIntervalMs: SWEEP_INTERVAL_MS,
});
let nextSweep = 0;
while (!stop.signal.aborted) {
  if (Date.now() >= nextSweep) {
    await safely("release-holds", sweep);
    nextSweep = Date.now() + SWEEP_INTERVAL_MS;
  }
  await safely("jobs", () => runDueJobs({ db, stripe }));
  await sleep(JOB_INTERVAL_MS, undefined, { signal: stop.signal }).catch(() => undefined);
}
health.close();
await db.$disconnect();
log("info", "worker", "Worker stopped");
