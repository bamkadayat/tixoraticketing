import type { Db } from "@tixora/db";
import { sessionUserSchema } from "@tixora/shared";
import { Router } from "express";
import { currentUser, endSession, type CookieSettings } from "./session.ts";

export function authRouter(db: Db, cookie: CookieSettings): Router {
  const router = Router();

  /* B6 item 3: the signed-in user or null. Never cached, since the answer depends on the cookie. */
  router.get("/auth/session", async (req, res) => {
    const user = sessionUserSchema.parse(await currentUser(db, cookie, req, res));
    res.set("Cache-Control", "no-store").json(user);
  });

  /* Deleting a session twice changes nothing, so like releasing a hold it needs no Idempotency-Key (Q-050). */
  router.post("/auth/sign-out", async (req, res) => {
    await endSession(db, cookie, req, res);
    res.status(204).end();
  });

  return router;
}
