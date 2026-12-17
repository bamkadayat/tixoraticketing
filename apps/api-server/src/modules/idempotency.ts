import { createHash } from "node:crypto";
import type { Db } from "@tixora/db";
import { idempotencyKeySchema } from "@tixora/shared";
import type { Request } from "express";
import { ApiError } from "../middleware/errors.ts";

export type Tx = Parameters<Parameters<Db["$transaction"]>[0]>[0];
type Scope = "create_hold" | "create_order";

/* Q-003, Q-050: every write sends an Idempotency-Key header. */
export function idempotencyKey(req: Request): string {
  const result = idempotencyKeySchema.safeParse(req.get("Idempotency-Key"));
  if (!result.success) {
    const message = result.error.issues[0]?.message ?? "Invalid value";
    throw new ApiError("VALIDATION_FAILED", "The Idempotency-Key header is missing or not valid", {
      header: "Idempotency-Key",
      message,
    });
  }
  return result.data;
}

export const hashOf = (canonical: unknown) =>
  createHash("sha256").update(JSON.stringify(canonical)).digest("hex");

/* Claims the key, or finds what an earlier request with this key made. A second request with the same key
   waits here until the first commits (then replays its result) or rolls back (then claims the key itself). */
export async function claimKey(tx: Tx, scope: Scope, key: string, hash: string): Promise<string | null> {
  const claimed = await tx.$queryRaw<{ key: string }[]>`
    INSERT INTO idempotency_keys (scope, key, request_hash) VALUES (${scope}::idempotency_scope, ${key}, ${hash})
    ON CONFLICT DO NOTHING RETURNING key`;
  if (claimed.length > 0) return null;
  const stored = await tx.idempotencyKey.findUnique({
    where: { scope_key: { scope, key } },
    select: { requestHash: true, resourceId: true },
  });
  if (stored?.requestHash !== hash || stored.resourceId === null) {
    throw new ApiError("CONFLICT", "This Idempotency-Key was used for a different request");
  }
  return stored.resourceId;
}

export const storeResource = (tx: Tx, scope: Scope, key: string, resourceId: string) =>
  tx.idempotencyKey.update({ where: { scope_key: { scope, key } }, data: { resourceId } });
