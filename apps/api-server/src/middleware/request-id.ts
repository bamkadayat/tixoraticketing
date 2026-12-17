import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

export const REQUEST_ID_HEADER = "X-Request-Id";
const VALID_ID = /^[A-Za-z0-9-]{1,64}$/;

/* Every request gets a correlation ID: the caller's, if it is a safe value, or a new one. It is sent back in
   the response header and written in every error log line. */
export function requestId(req: Request, res: Response, next: NextFunction): void {
  const incoming = req.get(REQUEST_ID_HEADER);
  res.set(REQUEST_ID_HEADER, incoming !== undefined && VALID_ID.test(incoming) ? incoming : randomUUID());
  next();
}
