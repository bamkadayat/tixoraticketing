import type { Response } from "express";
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
