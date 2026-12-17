import { Prisma, type Db } from "@tixora/db";
import Stripe from "stripe";
import { log } from "../log.ts";
import { issueTickets } from "./issue-tickets.ts";
import { JobError } from "./job-error.ts";
import { refundOrder } from "./refund-order.ts";

type ClaimedJob = { id: string; type: string; order_id: string; attempts: number; max_attempts: number };

export type Deps = { db: Db; stripe: Stripe };

/* The jobs this worker can run; a job of another type waits for the worker that knows it. */
const handlers: Record<string, (deps: Deps, job: ClaimedJob) => Promise<void>> = {
  issue_tickets: ({ db }, job) => issueTickets(db, job),
  refund_order: ({ db, stripe }, job) => refundOrder(db, stripe, job),
};
const BATCH_SIZE = 10;

/* Q-044: one statement takes up to 10 due jobs that no other worker holds, counts the attempt and moves run_at
   1, 2, 4, then 8 minutes ahead. That is the backoff and the lease at once: a job whose worker crashed is due
   again by itself. A job already at its last attempt is never claimed, so it can't break the claim for others
   (jobs_attempts_check). */
const claimJobs = (db: Db) =>
  db.$queryRaw<ClaimedJob[]>`
    UPDATE jobs j SET attempts = j.attempts + 1, updated_at = now(),
      run_at = now() + make_interval(mins => least(power(2, j.attempts), 8)::int)
    FROM (
      SELECT id FROM jobs
      WHERE status = 'queued' AND run_at <= now() AND attempts < max_attempts AND type::text IN (${Prisma.join(Object.keys(handlers))})
      ORDER BY run_at LIMIT ${BATCH_SIZE} FOR UPDATE SKIP LOCKED
    ) due
    WHERE j.id = due.id
    RETURNING j.id, j.type::text, j.order_id, j.attempts, j.max_attempts`;

/* A JobError's own words, otherwise only the error's name and code: messages can hold row values. After the
   last attempt the job is failed. */
function describe(err: unknown): string {
  if (err instanceof JobError) return err.message;
  const known =
    err instanceof Prisma.PrismaClientKnownRequestError || err instanceof Stripe.errors.StripeError;
  const code = known && err.code !== undefined ? ` ${err.code}` : "";
  return `${err instanceof Error ? err.name : "Error"}${code}`;
}

async function failJob(db: Db, job: ClaimedJob, err: unknown): Promise<void> {
  const error = describe(err);
  await db.$executeRaw`
    UPDATE jobs SET last_error = ${error}, updated_at = now(),
      status = CASE WHEN attempts >= max_attempts THEN 'failed'::job_status ELSE status END
    WHERE id = ${job.id}`;
  log("error", job.type, "Job failed", { jobId: job.id, attempt: job.attempts, error });
}

/* Runs every due job it claimed, one after another; a failure only affects its own job. */
export async function runDueJobs(deps: Deps): Promise<void> {
  const { db } = deps;
  for (const job of await claimJobs(db)) {
    try {
      await handlers[job.type]?.(deps, job);
      log("info", job.type, "Job done", { jobId: job.id, orderId: job.order_id });
    } catch (err) {
      await failJob(db, job, err);
    }
  }
}
