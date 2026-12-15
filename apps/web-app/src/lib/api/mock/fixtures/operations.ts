import type { FailedJob, WebhookEvent } from "@tixora/shared";

/* The failed jobs in mockup 12, on the seeded orders. */
export const failedJobs: FailedJob[] = [
  {
    id: "job-1",
    type: "send_ticket_email",
    orderId: "TX-48197",
    error: "Email provider did not respond within 10 s (POST /v3/messages timed out after 10000 ms)",
    attempts: 5,
    maxAttempts: 5,
    failedAt: "2026-12-15T09:31:00Z",
  },
  {
    id: "job-2",
    type: "issue_tickets",
    orderId: "TX-48203",
    error: "Database connection lost during transaction (connection terminated unexpectedly)",
    attempts: 5,
    maxAttempts: 5,
    failedAt: "2026-12-15T09:18:00Z",
  },
  {
    id: "job-3",
    type: "generate_qr_code",
    orderId: "TX-48166",
    error: "Invalid ticket code in message: expected TX-XXXX-NN",
    attempts: 5,
    maxAttempts: 5,
    failedAt: "2026-12-15T08:52:00Z",
  },
];

/* One normal payment, its duplicate delivery, an expired session and a forged request. */
export const webhookEvents: WebhookEvent[] = [
  {
    id: "wh-1",
    type: "checkout.session.completed",
    orderId: "TX-48197",
    receivedAt: "2026-12-01T10:13:02Z",
    signatureValid: true,
    duplicate: false,
  },
  {
    id: "wh-2",
    type: "checkout.session.completed",
    orderId: "TX-48197",
    receivedAt: "2026-12-01T10:13:09Z",
    signatureValid: true,
    duplicate: true,
  },
  {
    id: "wh-3",
    type: "checkout.session.expired",
    orderId: "TX-48190",
    receivedAt: "2026-12-02T14:40:00Z",
    signatureValid: true,
    duplicate: false,
  },
  {
    id: "wh-4",
    type: "checkout.session.completed",
    orderId: null,
    receivedAt: "2026-12-04T03:12:45Z",
    signatureValid: false,
    duplicate: false,
  },
];
