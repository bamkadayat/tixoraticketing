import { z } from "zod";
import { roleSchema } from "./common.ts";
import { userSchema } from "./order.ts";

/* `GET /auth/session`: the signed-in user, or null when signed out (B6, item 3). The user has one
   cumulative role (Q-052). */
export const sessionUserSchema = userSchema.nullable();

/* Any base works: it only tells same-site paths apart from URLs that leave the site. */
const BASE = "https://tixora.invalid";

/* B6-AC4: only a relative path on the web app, so `next` can't be used for an open redirect.
   "https://evil.example", "//evil.example" and "/\evil.example" resolve to another origin and fail. */
function isRelativePath(value: string): boolean {
  if (!value.startsWith("/")) return false;
  try {
    return new URL(value, BASE).origin === BASE;
  } catch {
    return false;
  }
}

/* `POST /auth/email`: send a sign-in link. `next` is where the link leads after sign-in (B6, item 4). */
export const emailSignInRequestSchema = z.object({
  email: z.email().max(254),
  next: z.string().max(500).refine(isRelativePath, "Use a path on this site, e.g. /tickets").optional(),
});

/* `POST /auth/demo`: sign in to the seeded demo account for a role (Q-053). */
export const demoSignInRequestSchema = z.object({ role: roleSchema });

/* `POST /me/organizer`: create the user's organizer profile and become an organizer (Q-052). */
export const becomeOrganizerRequestSchema = z.object({ name: z.string().trim().min(1).max(100) });
