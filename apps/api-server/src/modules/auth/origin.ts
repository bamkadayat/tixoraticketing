import type { RequestHandler } from "express";
import { ApiError } from "../../middleware/errors.ts";
import { sessionToken } from "./session.ts";

const WRITES = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/* B6 item 9 (CSRF): a write that carries the session cookie must come from the web app or the API itself.
   Writes without the cookie (guest checkout, the Stripe webhook) can't act as a user, so they pass. */
export function sameOriginWrites(origins: readonly string[]): RequestHandler {
  const allowed = new Set(origins);
  return (req, _res, next) => {
    if (!WRITES.has(req.method) || sessionToken(req) === null) {
      next();
      return;
    }
    const origin = req.get("Origin");
    if (origin !== undefined && allowed.has(origin)) {
      next();
      return;
    }
    next(new ApiError("FORBIDDEN", "This request must come from the Tixora site"));
  };
}
