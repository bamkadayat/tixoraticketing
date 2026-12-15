import type { ApiError } from "@tixora/shared";

/* Thrown by every API call that fails; `error` has the shared shape (Q-002). */
export class ApiRequestError extends Error {
  readonly error: ApiError;

  constructor(error: ApiError) {
    super(error.message);
    this.name = "ApiRequestError";
    this.error = error;
  }
}

const MIN_DELAY_MS = 300;
const MAX_DELAY_MS = 800;

/* `?mockError=1` in the page URL makes every call fail, to test error states (F0-AC6). */
function errorForced(): boolean {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("mockError") === "1";
}

/* Waits like a network call, then fails if forced or returns a copy of the result of `make`, so callers
   never change the mock's data by accident. */
export async function respond<T>(make: () => T): Promise<T> {
  const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS);
  await new Promise((resolve) => setTimeout(resolve, delay));
  if (errorForced()) {
    throw new ApiRequestError({ code: "CONFLICT", message: "Forced error (mockError=1)" });
  }
  return structuredClone(make());
}

export function notFound(what: string): ApiRequestError {
  return new ApiRequestError({ code: "NOT_FOUND", message: `${what} not found` });
}

export function failure(code: ApiError["code"], message: string): ApiRequestError {
  return new ApiRequestError({ code, message });
}
