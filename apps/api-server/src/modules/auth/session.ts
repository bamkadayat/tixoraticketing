import { createHash, randomBytes } from "node:crypto";
import type { Db, Prisma } from "@tixora/db";
import type { User } from "@tixora/shared";
import type { CookieOptions, Request, Response } from "express";

/* B6 item 3, ADR-007: a random token in an HttpOnly cookie; the database keeps only its SHA-256 (B6-AC3). */
const SESSION_COOKIE = "tixora_session";
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
/* Sliding: a session in use is extended, but at most once an hour, so reads don't write on every request. */
const SLIDE_AFTER_MS = 60 * 60 * 1000;
/* 32 random bytes in base64url are 43 characters; anything else can't be a session token. */
const TOKEN = /^[A-Za-z0-9_-]{43}$/;

/* Secure in production; Domain only where the web app and the API share a parent domain (Q-053). */
export type CookieSettings = { secure: boolean; domain?: string };

/* The columns of the contract's User; shared by the session and the sign-in endpoints. */
export const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  loginMethods: { select: { provider: true } },
} satisfies Prisma.UserSelect;

export function toUser(user: Prisma.UserGetPayload<{ select: typeof userSelect }>): User {
  const loginMethods = [...new Set(user.loginMethods.map((m) => m.provider))];
  return { id: user.id, name: user.name ?? "", email: user.email, role: user.role, loginMethods };
}

const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");

const cookieOptions = ({ secure, domain }: CookieSettings): CookieOptions => ({
  httpOnly: true,
  sameSite: "lax",
  secure,
  path: "/",
  ...(domain === undefined ? {} : { domain }),
});

/* The session token from the Cookie header, read with a few lines instead of a cookie parser. */
export function sessionToken(req: Request): string | null {
  for (const part of (req.get("Cookie") ?? "").split(";")) {
    const at = part.indexOf("=");
    if (at === -1 || part.slice(0, at).trim() !== SESSION_COOKIE) continue;
    const value = part.slice(at + 1).trim();
    return TOKEN.test(value) ? value : null;
  }
  return null;
}

/* Signs the user in: a new session row and its cookie, valid for 30 days. */
export async function startSession(db: Db, cookie: CookieSettings, res: Response, userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_MS);
  await db.session.create({ data: { userId, tokenHash: tokenHash(token), expiresAt }, select: { id: true } });
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions(cookie), expires: expiresAt });
}

/* The signed-in user, or null. An expired session is deleted and its cookie cleared. */
export async function currentUser(
  db: Db,
  cookie: CookieSettings,
  req: Request,
  res: Response,
): Promise<User | null> {
  const token = sessionToken(req);
  if (token === null) return null;
  const hash = tokenHash(token);
  const session = await db.session.findUnique({
    where: { tokenHash: hash },
    select: {
      lastSeenAt: true,
      expiresAt: true,
      user: { select: userSelect },
    },
  });
  const now = Date.now();
  if (session === null || session.expiresAt.getTime() <= now) {
    if (session !== null) await db.session.deleteMany({ where: { tokenHash: hash } });
    res.clearCookie(SESSION_COOKIE, cookieOptions(cookie));
    return null;
  }
  if (now - session.lastSeenAt.getTime() >= SLIDE_AFTER_MS) {
    const expiresAt = new Date(now + SESSION_MS);
    await db.session.updateMany({
      where: { tokenHash: hash },
      data: { lastSeenAt: new Date(now), expiresAt },
    });
    res.cookie(SESSION_COOKIE, token, { ...cookieOptions(cookie), expires: expiresAt });
  }
  return toUser(session.user);
}

/* Signs out: deletes the session row, if any, and clears the cookie. Doing it twice changes nothing. */
export async function endSession(db: Db, cookie: CookieSettings, req: Request, res: Response) {
  const token = sessionToken(req);
  if (token !== null) await db.session.deleteMany({ where: { tokenHash: tokenHash(token) } });
  res.clearCookie(SESSION_COOKIE, cookieOptions(cookie));
}
