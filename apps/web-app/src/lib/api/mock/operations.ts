import type { OperationsApi } from "../types.ts";
import { failedJobs, webhookEvents } from "./fixtures/operations.ts";
import { expiredHoldCount } from "./holds.ts";
import { once } from "./idempotency.ts";
import { orders } from "./orders.ts";
import { notFound, respond } from "./respond.ts";

const osloDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Oslo" });
const allOrders = () => [...orders.values()].map((r) => r.order);

export const operationsApi: OperationsApi = {
  getQueueStats: () =>
    respond(() => {
      const today = osloDay.format(new Date());
      return {
        awaitingPayment: allOrders().filter((o) => o.status === "pending_payment").length,
        confirmedToday: allOrders().filter(
          (o) => o.status === "confirmed" && osloDay.format(new Date(o.createdAt)) === today,
        ).length,
        expiredHolds: expiredHoldCount(),
        /* The mock has no job queue until M6; queued and retrying are fixed. */
        jobsQueued: 4,
        retrying: 2,
        failed: failedJobs.length,
      };
    }),
  listFailedJobs: () => respond(() => failedJobs),
  retryFailedJob: (id, key) =>
    respond(() => {
      once(key, () => {
        const index = failedJobs.findIndex((j) => j.id === id);
        if (index === -1) throw notFound("Failed job");
        failedJobs.splice(index, 1);
      });
    }),
  listWebhookEvents: () => respond(() => webhookEvents),
  listRecentOrders: () =>
    respond(() =>
      allOrders()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 20),
    ),
};
