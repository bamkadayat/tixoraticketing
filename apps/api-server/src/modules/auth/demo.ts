import type { Db } from "@tixora/db";
import { demoSignInRequestSchema, sessionUserSchema } from "@tixora/shared";
import { Router } from "express";
import { notFound, validate } from "../../middleware/errors.ts";
import { enforceLimit, fixedWindow, limitKey } from "../../middleware/rate-limit.ts";
import { startSession, toUser, userSelect, type CookieSettings } from "./session.ts";

/* Q-053, B6 item 6: the demo buttons sign in to the seeded demo account for a role, which keeps its seeded
   role. app.ts mounts this only when DEMO_SIGN_IN=true, so otherwise the route is NOT_FOUND (B6-AC7). A new
   session per call, like any sign-in, so it needs no Idempotency-Key. */
export function demoRouter(db: Db, cookie: CookieSettings, proxySecret: string | null): Router {
  const router = Router();
  /* B6 item 9: 30 demo sign-ins per IP in 15 minutes. */
  const perIp = fixedWindow(30, 15 * 60 * 1000);
  const ipOf = limitKey(proxySecret);

  router.post("/auth/demo", async (req, res) => {
    enforceLimit(res, perIp(ipOf(req)));
    const { role } = validate(demoSignInRequestSchema, req.body);
    const user = await db.user.findUnique({ where: { id: `user-demo-${role}` }, select: userSelect });
    if (user === null) throw notFound("Demo account");
    await startSession(db, cookie, res, user.id);
    res.set("Cache-Control", "no-store").json(sessionUserSchema.parse(toUser(user)));
  });

  return router;
}
