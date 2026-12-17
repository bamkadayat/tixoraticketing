import { z } from "zod";
import { categorySchema, citySchema } from "./common.ts";

/* The `Idempotency-Key` header every write sends; a UUID fits (Q-003, Q-050). */
export const idempotencyKeySchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]{8,200}$/, "Use 8 to 200 letters, digits, - or _");

/* Every API error has this shape (Q-002). */
export const errorCodeSchema = z.enum([
  "VALIDATION_FAILED",
  "NOT_AUTHENTICATED",
  "FORBIDDEN",
  "NOT_FOUND",
  "SOLD_OUT",
  "HOLD_EXPIRED",
  "RATE_LIMITED",
  "CONFLICT",
  /* An unexpected server failure; the message is generic and the cause is only logged (Q-049). */
  "INTERNAL_ERROR",
  /* The payment provider failed or timed out (HTTP 503); the same request can be sent again (Q-051). */
  "PAYMENT_UNAVAILABLE",
]);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

export const apiErrorSchema = z.object({
  code: errorCodeSchema,
  message: z.string(),
  details: z.unknown().optional(),
});
export type ApiError = z.infer<typeof apiErrorSchema>;

/* Cursor pagination: `?limit=20&cursor=…` in, `{ items, nextCursor }` out (Q-004).
   The limit goes to 100, not R-DB-3's 50, while the Explore calendar loads a month at once (Q-049). */
export const pageQuerySchema = z.object({
  limit: z.coerce.number().pipe(z.int().min(1).max(100)).default(20),
  cursor: z.string().max(200).optional(),
});
export type PageQuery = z.infer<typeof pageQuerySchema>;

export const pageSchema = <T extends z.ZodType>(item: T) =>
  z.object({ items: z.array(item), nextCursor: z.string().nullable() });
export type Page<T> = { items: T[]; nextCursor: string | null };

/* Explore filters as URL query parameters (Q-005, Q-013). `maxPrice` is in øre, like Money. */
/* Q-037: an empty or blank query parameter means "not set". A plain GET form (F1 search without
   JavaScript) always sends every field, e.g. `?q=&city=`. */
const dropBlank = (value: unknown) =>
  typeof value === "object" && value !== null
    ? Object.fromEntries(Object.entries(value).filter(([, v]) => typeof v !== "string" || v.trim() !== ""))
    : value;

export const eventFiltersSchema = z.preprocess(
  dropBlank,
  z.object({
    q: z.string().trim().min(1).max(100).optional(),
    category: categorySchema.optional(),
    city: citySchema.optional(),
    from: z.iso.date().optional(),
    to: z.iso.date().optional(),
    maxPrice: z.coerce.number().pipe(z.int().nonnegative()).optional(),
    stepFree: z.stringbool().optional(),
    hearingLoop: z.stringbool().optional(),
    quiet: z.stringbool().optional(),
    sort: z.enum(["date", "price", "popularity"]).default("date"),
  }),
);
export type EventFilters = z.infer<typeof eventFiltersSchema>;
