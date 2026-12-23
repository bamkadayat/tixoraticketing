import { apiErrorSchema } from "@tixora/shared";
import { apiUrl } from "../api-url.ts";
import { ApiRequestError } from "../error.ts";
import { browserOrigin, relaySessionCookie, SESSION_COOKIE, sessionCookie } from "./session-cookie.ts";

/* Long enough for the API to create a Stripe Checkout session; a write can be sent again with its key (Q-003). */
const TIMEOUT_MS = 10_000;

type Schema<T> = { safeParse(input: unknown): { success: true; data: T } | { success: false } };
/* relay: pass the API's session cookie on to the browser (sign-in and sign-out, in server actions only). */
type Call = { method?: "GET" | "POST" | "DELETE"; body?: unknown; key?: string; relay?: boolean };

/* Q-053: the server's fetch sends no Origin of its own, and the API refuses writes that carry the session
   cookie unless they come from the web app (B6 item 9). So the server forwards the browser's cookie on every
   call and names the web app as the origin of every write: WEB_ORIGIN, else the Origin the browser sent,
   which Next.js has checked against this site for a server action. tixora-web has no WEB_ORIGIN (#361). */
async function forwardSession(headers: Headers, method: string): Promise<void> {
  const token = await sessionCookie();
  if (token !== undefined) headers.set("cookie", `${SESSION_COOKIE}=${encodeURIComponent(token)}`);
  if (method === "GET") return;
  const origin = process.env["WEB_ORIGIN"] || (await browserOrigin());
  if (origin) headers.set("origin", origin);
}

/* A failure the buyer can't act on: the API is down or slow, or sent something outside the contract.
   The cause is only logged, like the API's own INTERNAL_ERROR (Q-049). */
function unavailable(path: string, cause: unknown): ApiRequestError {
  console.error(JSON.stringify({ level: "error", api: path, cause: String(cause) }));
  return new ApiRequestError({ code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." });
}

async function send(path: string, call: Call): Promise<Response> {
  const headers = new Headers({ accept: "application/json" });
  if (call.body !== undefined) headers.set("content-type", "application/json");
  if (call.key !== undefined) headers.set("idempotency-key", call.key);
  const method = call.method ?? "GET";
  await forwardSession(headers, method);
  /* Loaded here, on the server, so the shared key stays out of the browser bundle that also reaches this file. */
  if (typeof window === "undefined") await (await import("./visitor.ts")).forwardVisitor(headers);
  const init: RequestInit = {
    method,
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  };
  if (call.body !== undefined) init.body = JSON.stringify(call.body);
  let res: Response;
  try {
    res = await fetch(`${apiUrl() ?? ""}/api/v1${path}`, init);
  } catch (cause) {
    throw unavailable(path, cause);
  }
  if (call.relay === true) await relaySessionCookie(res);
  return res;
}

async function json(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return undefined;
  }
}

/* Error bodies keep their code, so HOLD_EXPIRED, SOLD_OUT and the rest reach features as from the mock (Q-002). */
async function failure(res: Response, path: string): Promise<ApiRequestError> {
  const error = apiErrorSchema.safeParse(await json(res));
  return error.success ? new ApiRequestError(error.data) : unavailable(path, `HTTP ${String(res.status)}`);
}

/* Sends one call and parses the answer with its shared Zod schema. */
export async function request<T>(schema: Schema<T>, path: string, call: Call = {}): Promise<T> {
  const res = await send(path, call);
  if (!res.ok) throw await failure(res, path);
  const parsed = schema.safeParse(await json(res));
  if (!parsed.success) throw unavailable(path, "response does not match the contract");
  return parsed.data;
}

/* For calls that answer 204 No Content. */
export async function requestEmpty(path: string, call: Call): Promise<void> {
  const res = await send(path, call);
  if (!res.ok) throw await failure(res, path);
}
