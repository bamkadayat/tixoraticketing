import { z } from "zod";
import { isoDateTime, moneySchema } from "./common.ts";

/* Fields from the F6 dashboard and mockup 09 (Q-017). Changes compare with the previous period. */
export const organizerStatsSchema = z.object({
  revenue: moneySchema,
  revenueChangePercent: z.number(),
  ticketsSold: z.int().nonnegative(),
  ticketsSoldChangePercent: z.number(),
  activeEvents: z.int().nonnegative(),
  activeEventsChange: z.int(),
  checkInRatePercent: z.number().min(0).max(100),
  checkInRateChangePoints: z.number(),
  revenueByDay: z.array(z.object({ date: z.iso.date(), revenue: moneySchema })),
  ticketTypes: z.array(z.object({ name: z.string(), sold: z.int().nonnegative() })),
});
export type OrganizerStats = z.infer<typeof organizerStatsSchema>;

/* The six "Status now" tiles on F9 Operations, mockup 12 (Q-017). */
export const queueStatsSchema = z.object({
  awaitingPayment: z.int().nonnegative(),
  confirmedToday: z.int().nonnegative(),
  expiredHolds: z.int().nonnegative(),
  jobsQueued: z.int().nonnegative(),
  retrying: z.int().nonnegative(),
  failed: z.int().nonnegative(),
});
export type QueueStats = z.infer<typeof queueStatsSchema>;

export const failedJobSchema = z.object({
  id: z.string(),
  type: z.enum(["send_ticket_email", "issue_tickets", "generate_qr_code"]),
  orderId: z.string(),
  error: z.string(),
  attempts: z.int().nonnegative(),
  maxAttempts: z.int().positive(),
  failedAt: isoDateTime,
});
export type FailedJob = z.infer<typeof failedJobSchema>;

/* A payment provider webhook as received (F9 "Payment events" tab). */
export const webhookEventSchema = z.object({
  id: z.string(),
  type: z.string(),
  orderId: z.string().nullable(),
  receivedAt: isoDateTime,
  signatureValid: z.boolean(),
  duplicate: z.boolean(),
});
export type WebhookEvent = z.infer<typeof webhookEventSchema>;

export const checkInOutcomeSchema = z.enum(["valid", "already_used", "not_valid", "wrong_event"]);
export type CheckInOutcome = z.infer<typeof checkInOutcomeSchema>;

/* Shown before the first scan: progress and the last 5 check-ins (F8, mockup 11, Q-032). */
export const checkInSummarySchema = z.object({
  checkedIn: z.int().nonnegative(),
  total: z.int().nonnegative(),
  recent: z.array(z.object({ code: z.string(), outcome: checkInOutcomeSchema, at: isoDateTime })).max(5),
});
export type CheckInSummary = z.infer<typeof checkInSummarySchema>;

/* The result of checkInTicket, for the four F8 outcomes, plus the event's running count (mockup 11). */
const checkInBase = {
  code: z.string(),
  checkedIn: z.int().nonnegative(),
  total: z.int().nonnegative(),
};
export const checkInResultSchema = z.discriminatedUnion("outcome", [
  z.object({ ...checkInBase, outcome: z.literal("valid"), tierName: z.string(), checkedInAt: isoDateTime }),
  z.object({ ...checkInBase, outcome: z.literal("already_used"), tierName: z.string(), usedAt: isoDateTime }),
  z.object({ ...checkInBase, outcome: z.literal("not_valid") }),
  z.object({ ...checkInBase, outcome: z.literal("wrong_event"), eventTitle: z.string() }),
]);
export type CheckInResult = z.infer<typeof checkInResultSchema>;
