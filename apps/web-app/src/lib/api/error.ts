import type { ApiError } from "@tixora/shared";

/* Thrown by every API call that fails, from the mock or the real API; `error` has the shared shape (Q-002). */
export class ApiRequestError extends Error {
  readonly error: ApiError;

  constructor(error: ApiError) {
    super(error.message);
    this.name = "ApiRequestError";
    this.error = error;
  }
}
