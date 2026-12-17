import type { Db } from "@tixora/db";
import { createOrderRequestSchema } from "@tixora/shared";
import { Router } from "express";
import { validate } from "../../middleware/errors.ts";
import { REQUEST_ID_HEADER } from "../../middleware/request-id.ts";
import { idempotencyKey } from "../idempotency.ts";
import type { Payments } from "../payments/stripe.ts";
import { createOrder } from "./create-order.ts";

export function ordersRouter(db: Db, payments: Payments): Router {
  const router = Router();

  /* B3, Q-051: 201 for a new order; the same key again returns the same order and URL with 200. */
  router.post("/orders", async (req, res) => {
    const key = idempotencyKey(req);
    const request = validate(createOrderRequestSchema, req.body);
    const { body, created } = await createOrder(db, payments, request, key, res.get(REQUEST_ID_HEADER));
    res.status(created ? 201 : 200).json(body);
  });

  return router;
}
