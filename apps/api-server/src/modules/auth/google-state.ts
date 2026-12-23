import { createHmac, timingSafeEqual } from "node:crypto";
import type { CookieOptions, Request, Response } from "express";

/* B6 item 5: what the callback must check, kept between the redirect to Google and the way back. The cookie
   is signed, not encrypted: none of it is secret from the browser that started the sign-in. */
export type GoogleState = { state: string; nonce: string; verifier: string; next: string | null };

const STATE_COOKIE = "tixora_google";
const STATE_MS = 10 * 60 * 1000;
/* Only the callback needs it, so other requests never carry it. */
const PATH = "/api/v1/auth/google";

const sign = (secret: string, payload: string) =>
  createHmac("sha256", secret).update(payload).digest("base64url");

/* SameSite=Lax: Google brings the browser back with a top-level GET, which still sends the cookie. */
const options = (secure: boolean): CookieOptions => ({ httpOnly: true, sameSite: "lax", secure, path: PATH });

export function saveState(res: Response, secret: string, secure: boolean, value: GoogleState) {
  const payload = Buffer.from(JSON.stringify({ ...value, exp: Date.now() + STATE_MS })).toString("base64url");
  res.cookie(STATE_COOKIE, `${payload}.${sign(secret, payload)}`, { ...options(secure), maxAge: STATE_MS });
}

function cookieValue(req: Request): string | null {
  for (const part of (req.get("Cookie") ?? "").split(";")) {
    const at = part.indexOf("=");
    if (at !== -1 && part.slice(0, at).trim() === STATE_COOKIE) return part.slice(at + 1).trim();
  }
  return null;
}

/* The saved state, or null when it is missing, forged or older than 10 minutes. Cleared either way: a
   state is used once. */
export function takeState(req: Request, res: Response, secret: string, secure: boolean): GoogleState | null {
  res.clearCookie(STATE_COOKIE, options(secure));
  const [payload, signature, ...rest] = (cookieValue(req) ?? "").split(".");
  if (payload === undefined || signature === undefined || rest.length > 0) return null;
  const expected = Buffer.from(sign(secret, payload));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  const value = JSON.parse(Buffer.from(payload, "base64url").toString()) as GoogleState & { exp: number };
  if (value.exp <= Date.now()) return null;
  return { state: value.state, nonce: value.nonce, verifier: value.verifier, next: value.next };
}
