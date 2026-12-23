import { createHash, randomBytes } from "node:crypto";
import type { Db } from "@tixora/db";
import { emailSignInRequestSchema } from "@tixora/shared";
import { Router, type Request, type Response } from "express";
import { validate } from "../../middleware/errors.ts";
import { enforceLimit, fixedWindow } from "../../middleware/rate-limit.ts";
import { REQUEST_ID_HEADER } from "../../middleware/request-id.ts";
import type { SendLink } from "./mailgun.ts";
import { startSession, type CookieSettings } from "./session.ts";
import { ROLE_HOME, signInUser } from "./sign-in.ts";

export type EmailLinkSettings = {
  cookie: CookieSettings;
  webOrigin: string;
  apiOrigin: string;
  ownerEmails: readonly string[];
  sendLink: SendLink;
};

const LINK_MS = 15 * 60 * 1000;
const TOKEN = /^[A-Za-z0-9_-]{43}$/;
const emailOnly = emailSignInRequestSchema.pick({ email: true });

const sha256 = (token: string) => createHash("sha256").update(token).digest("hex");

/* B6-AC4: a `next` that isn't a path on the web app is dropped, so the link falls back to the role's home. */
const safeNext = (next: unknown) => emailSignInRequestSchema.shape.next.safeParse(next).data ?? null;

/* Marks the link used in one UPDATE, so of two clicks at once only one can sign in (B6-AC1). */
async function useLink(db: Db, token: unknown) {
  if (typeof token !== "string" || !TOKEN.test(token)) return null;
  const now = new Date();
  const [link] = await db.magicLinkToken.updateManyAndReturn({
    where: { tokenHash: sha256(token), usedAt: null, expiresAt: { gt: now } },
    data: { usedAt: now },
    select: { email: true, next: true },
  });
  return link ?? null;
}

function logMailError(res: Response, err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(
    JSON.stringify({ level: "error", requestId: res.get(REQUEST_ID_HEADER), error: "mail", message }),
  );
}

/* B6 item 4: sign in with a link sent by email. */
export function emailLinkRouter(db: Db, settings: EmailLinkSettings): Router {
  const router = Router();
  /* B6 item 9: 5 links per email and 20 per IP in 15 minutes. */
  const perEmail = fixedWindow(5, LINK_MS);
  const perIp = fixedWindow(20, LINK_MS);

  /* Always 204 for a valid email, whether or not it has an account (no account probing). Asking again sends
     another link, limited above, so like sign-out it needs no Idempotency-Key. */
  router.post("/auth/email", async (req: Request, res) => {
    const email = validate(emailOnly, req.body).email.toLowerCase();
    enforceLimit(res, perIp(req.ip ?? ""));
    enforceLimit(res, perEmail(email));
    const token = randomBytes(32).toString("base64url");
    const next = safeNext((req.body as { next?: unknown }).next);
    const expiresAt = new Date(Date.now() + LINK_MS);
    await db.magicLinkToken.create({
      data: { email, tokenHash: sha256(token), next, expiresAt },
      select: { id: true },
    });
    /* Sent after the row is saved, outside any transaction; a failure is logged, never shown. */
    const link = `${settings.apiOrigin}/api/v1/auth/email/verify?token=${token}`;
    await settings.sendLink(email, link).catch((err: unknown) => {
      logMailError(res, err);
    });
    res.status(204).end();
  });

  /* A used, expired or unknown link goes back to the sign-in page. */
  router.get("/auth/email/verify", async (req, res) => {
    res.set("Cache-Control", "no-store");
    const link = await useLink(db, req.query["token"]);
    if (link === null) {
      res.redirect(`${settings.webOrigin}/sign-in?error=expired`);
      return;
    }
    const user = await signInUser(db, settings.ownerEmails, {
      email: link.email,
      provider: "email",
      subject: link.email,
    });
    await startSession(db, settings.cookie, res, user.id);
    res.redirect(`${settings.webOrigin}${link.next ?? ROLE_HOME[user.role]}`);
  });

  return router;
}
