import type { ApiError as ApiErrorBody, ErrorCode } from "@tixora/shared";
import type { NextFunction, Request, Response } from "express";
import { REQUEST_ID_HEADER } from "./request-id.ts";

const STATUS: Record<ErrorCode, number> = {
  VALIDATION_FAILED: 400,
  NOT_AUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  SOLD_OUT: 409,
  HOLD_EXPIRED: 410,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
  PAYMENT_UNAVAILABLE: 503,
};

/* A failure the caller can act on, sent as the shared shape { code, message, details? } (Q-002). */
export class ApiError extends Error {
  readonly body: ApiErrorBody;

  constructor(code: ErrorCode, message: string, details?: unknown) {
    super(message);
    this.body = details === undefined ? { code, message } : { code, message, details };
  }
}

export const notFound = (what: string) => new ApiError("NOT_FOUND", `${what} not found`);

type Issue = { path: readonly PropertyKey[]; message: string };
type Schema<T> = {
  safeParse(input: unknown): { success: true; data: T } | { success: false; error: { issues: Issue[] } };
};

/* R-DB-3: every input goes through its shared Zod schema before it reaches a query. */
export function validate<T>(schema: Schema<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const details = result.error.issues.map((i) => ({
    path: i.path.map(String).join("."),
    message: i.message,
  }));
  throw new ApiError("VALIDATION_FAILED", "The request is not valid", details);
}

export function routeNotFound(_req: Request, res: Response): void {
  res.status(404).json({ code: "NOT_FOUND", message: "Route not found" } satisfies ApiErrorBody);
}

/* express.json() marks a body it can't read with one of these types. */
const BODY_ERRORS = new Set(["entity.parse.failed", "entity.too.large", "encoding.unsupported"]);
const isBodyError = (err: unknown) =>
  typeof err === "object" && err !== null && "type" in err && BODY_ERRORS.has(String(err.type));

/* The last middleware. Unknown errors return a generic 500 and are logged as one JSON line with the request
   ID; the line never holds the body, headers or query string, and the stack never reaches the response. */
export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction): void {
  /* A response already under way can't change; Express's own handler closes the connection. */
  if (res.headersSent) {
    next(err);
    return;
  }
  if (err instanceof ApiError) {
    res.status(STATUS[err.body.code]).json(err.body);
    return;
  }
  if (isBodyError(err)) {
    res.status(400).json({ code: "VALIDATION_FAILED", message: "The request body is not valid JSON" });
    return;
  }
  const error = err instanceof Error ? err : new Error(String(err));
  console.error(
    JSON.stringify({
      level: "error",
      requestId: res.get(REQUEST_ID_HEADER),
      method: req.method,
      path: req.path,
      error: error.name,
      message: error.message,
      stack: error.stack,
    }),
  );
  res.status(500).json({ code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." });
}
