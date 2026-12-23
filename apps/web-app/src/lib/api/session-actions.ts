"use server";

import { demoSignInRequestSchema, emailSignInRequestSchema, type ApiError, type Role } from "@tixora/shared";
import { ApiRequestError } from "./error.ts";
import { serverSessionApi, type SignInStart } from "./session-server.ts";
import type { Session } from "./types.ts";

/* Next.js hides the details of an error thrown in a server action, so the API's error comes back as a
   value and the browser throws it again with its code (Q-002). */
export type Settled<T> = { ok: true; value: T } | { ok: false; error: ApiError };

async function settle<T>(run: () => Promise<T>): Promise<Settled<T>> {
  try {
    return { ok: true, value: await run() };
  } catch (err) {
    if (err instanceof ApiRequestError) return { ok: false, error: err.error };
    throw err;
  }
}

type Issue = { path: PropertyKey[]; message: string };

/* The same error the API sends for bad input (Q-002). */
const invalid = (issues: Issue[] = []): Settled<never> => ({
  ok: false,
  error: {
    code: "VALIDATION_FAILED",
    message: "Check the highlighted fields",
    details: issues.map((i) => ({ path: i.path.map(String).join("."), message: i.message })),
  },
});

/* The browser's session calls run here, on the server, which holds API_URL and the session cookie (Q-053).
   A server action is a public endpoint, so its input is checked first (Q-049). */

export async function getSessionOnServer(): Promise<Settled<Session | null>> {
  return settle(async () => (await serverSessionApi()).getSession(true));
}

/* B6-AC4: a `next` that isn't a path on the web app is dropped, and the API sends the user to their home. */
export async function signInOnServer(method: unknown, next: unknown): Promise<Settled<SignInStart>> {
  if (method !== "google") return invalid();
  const safe = emailSignInRequestSchema.shape.next.safeParse(next).data;
  return settle(async () => (await serverSessionApi()).signIn(method, safe));
}

export async function requestMagicLinkOnServer(email: string, next?: string): Promise<Settled<void>> {
  const parsed = emailSignInRequestSchema.safeParse({ email, next });
  if (!parsed.success) return invalid(parsed.error.issues);
  return settle(async () => (await serverSessionApi()).requestMagicLink(parsed.data.email, parsed.data.next));
}

export async function signInDemoOnServer(role: Role): Promise<Settled<Session>> {
  const parsed = demoSignInRequestSchema.safeParse({ role });
  if (!parsed.success) return invalid(parsed.error.issues);
  return settle(async () => (await serverSessionApi()).signInDemo(parsed.data.role));
}

export async function signOutOnServer(): Promise<Settled<void>> {
  return settle(async () => (await serverSessionApi()).signOut());
}
