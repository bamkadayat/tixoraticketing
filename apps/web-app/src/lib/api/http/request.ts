import { apiErrorSchema } from "@tixora/shared";
import { ApiRequestError } from "../error.ts";

/* Long enough for the API to create a Stripe Checkout session; a write can be sent again with its key (Q-003). */
const TIMEOUT_MS = 10_000;

type Schema<T> = { safeParse(input: unknown): { success: true; data: T } | { success: false } };
type Call = { method?: "GET" | "POST" | "DELETE"; body?: unknown; key?: string };

/* The real API's base URL. Read on every call, because it is set when the app starts, not at build time. */
export const apiUrl = (): string | undefined => process.env["API_URL"] || undefined;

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
  const init: RequestInit = {
    method: call.method ?? "GET",
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  };
  if (call.body !== undefined) init.body = JSON.stringify(call.body);
  try {
    return await fetch(`${apiUrl() ?? ""}/api/v1${path}`, init);
  } catch (cause) {
    throw unavailable(path, cause);
  }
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
