import type { Db } from "@tixora/db";
import { becomeOrganizerRequestSchema, pageQuerySchema } from "@tixora/shared";
import { Router } from "express";
import { validate } from "../../middleware/errors.ts";
import { requireUser, signedInUser } from "../auth/require-user.ts";
import type { CookieSettings } from "../auth/session.ts";
import { becomeOrganizer } from "./organizer.ts";
import { listMyOrders } from "./orders.ts";

/* B6 items 7 and 8: the signed-in user's own resources. */
export function meRouter(db: Db, cookie: CookieSettings): Router {
  const router = Router();
  router.use("/me", requireUser(db, cookie));

  /* Q-052. Repeating it returns the same organizer (organizers.user_id is unique), so like releasing a hold it
     needs no Idempotency-Key (Q-050). */
  router.post("/me/organizer", async (req, res) => {
    const { name } = validate(becomeOrganizerRequestSchema, req.body);
    res.json(await becomeOrganizer(db, signedInUser(req).id, name));
  });

  router.get("/me/orders", async (req, res) => {
    const page = validate(pageQuerySchema, req.query);
    res.set("Cache-Control", "no-store").json(await listMyOrders(db, signedInUser(req).id, page));
  });

  return router;
}
