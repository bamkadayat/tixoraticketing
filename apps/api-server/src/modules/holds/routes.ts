import { releaseHold, type Db } from "@tixora/db";
import { idempotencyKeySchema, quoteRequestSchema } from "@tixora/shared";
import { Router, type Request } from "express";
import { ApiError, notFound, validate } from "../../middleware/errors.ts";
import { createHold } from "./create-hold.ts";
import { findHold } from "./hold-shape.ts";

const MAX_ID_LENGTH = 64;
const expired = () => new ApiError("HOLD_EXPIRED", "Your tickets were released");

/* Q-003: every write sends an Idempotency-Key header. */
function idempotencyKey(req: Request): string {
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

export function holdsRouter(db: Db): Router {
  const router = Router();

  /* B2: 201 for a new hold; the same key and body again returns the same hold with 200. */
  router.post("/holds", async (req, res) => {
    const key = idempotencyKey(req);
    const { holdId, replayed } = await createHold(db, validate(quoteRequestSchema, req.body), key);
    const stored = await findHold(db, holdId);
    if (stored === null) throw notFound("Hold");
    res.status(replayed ? 200 : 201).json(stored.hold);
  });

  /* Q-050: a released or expired hold is HOLD_EXPIRED. An expired hold gives its stock back first (lazily). */
  router.get("/holds/:id", async (req, res) => {
    const { id } = req.params;
    const stored = id.length > MAX_ID_LENGTH ? null : await findHold(db, id);
    if (stored === null) throw notFound("Hold");
    if (!stored.active) {
      await releaseHold(db, id);
      throw expired();
    }
    res.json(stored.hold);
  });

  /* Leave or Change tickets (F4). Releasing twice changes nothing; no key needed (Q-050). */
  router.delete("/holds/:id", async (req, res) => {
    const { id } = req.params;
    const stored = id.length > MAX_ID_LENGTH ? null : await findHold(db, id);
    if (stored === null) throw notFound("Hold");
    await releaseHold(db, id);
    res.status(204).end();
  });

  return router;
}
