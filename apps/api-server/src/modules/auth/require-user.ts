import type { Db } from "@tixora/db";
import type { User } from "@tixora/shared";
import type { Request, RequestHandler } from "express";
import { ApiError } from "../../middleware/errors.ts";
import { currentUser, type CookieSettings } from "./session.ts";

/* The user requireUser found for each request; gone with the request. */
const users = new WeakMap<Request, User>();

/* Private routes need a session (R-TEST, Auth): 401 NOT_AUTHENTICATED without one. */
export function requireUser(db: Db, cookie: CookieSettings): RequestHandler {
  return async (req, res, next) => {
    const user = await currentUser(db, cookie, req, res);
    if (user === null) throw new ApiError("NOT_AUTHENTICATED", "Sign in to continue");
    users.set(req, user);
    next();
  };
}

/* The signed-in user, in a route behind requireUser. */
export function signedInUser(req: Request): User {
  const user = users.get(req);
  if (user === undefined) throw new Error("signedInUser needs requireUser before the route");
  return user;
}
