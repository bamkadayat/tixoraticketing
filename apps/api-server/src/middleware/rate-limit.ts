import type { Request, Response } from "express";
import { ApiError } from "./errors.ts";

/* Past this many keys, a hit first drops the windows that have ended, so memory stays bounded. */
const SWEEP_AT = 10_000;

/* B6 item 9: a fixed-window counter in memory, one per limit. The API runs as one instance (ADR-006), so
   memory is enough; a restart starts every window afresh. `hit` counts one request for the key and returns
   the seconds until its window ends when the limit is passed, else null. */
export function fixedWindow(limit: number, windowMs: number): (key: string) => number | null {
  const windows = new Map<string, { count: number; endsAt: number }>();
  return (key) => {
    const now = Date.now();
    if (windows.size >= SWEEP_AT) {
      for (const [k, w] of windows) if (w.endsAt <= now) windows.delete(k);
    }
    let window = windows.get(key);
    if (window === undefined || window.endsAt <= now) {
      window = { count: 0, endsAt: now + windowMs };
      windows.set(key, window);
    }
    window.count += 1;
    return window.count <= limit ? null : Math.ceil((window.endsAt - now) / 1000);
  };
}

/* Throws 429 RATE_LIMITED with Retry-After when `retryAfter` (from `hit`) is set. */
export function enforceLimit(res: Response, retryAfter: number | null): void {
  if (retryAfter === null) return;
  res.set("Retry-After", String(retryAfter));
  throw new ApiError("RATE_LIMITED", "Too many attempts. Please wait a few minutes and try again.");
}

/* The client's address, the key for per-IP limits. app.ts trusts the one proxy in front of the API (Azure App
   Service's front end), so req.ip is the X-Forwarded-For entry that proxy added; entries a client sends sit
   before it and are ignored. The front end may append the client's port (`203.0.113.7:56789`,
   `[2001:db8::1]:56789`), which is dropped so one client keeps one bucket. Without a proxy req.ip is the socket
   address, as before. */
export function clientIp(req: Request): string {
  const ip = (req.ip ?? "").toLowerCase();
  const bracketed = /^\[([^\]]+)\](?::\d+)?$/.exec(ip);
  if (bracketed) return bracketed[1] ?? "";
  return /^[\d.]+:\d+$/.test(ip) ? ip.slice(0, ip.lastIndexOf(":")) : ip;
}
