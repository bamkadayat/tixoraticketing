import type { Db } from "@tixora/db";
import { createOrderRequestSchema } from "@tixora/shared";
import { Router } from "express";
import { notFound, validate } from "../../middleware/errors.ts";
import { REQUEST_ID_HEADER } from "../../middleware/request-id.ts";
import { idempotencyKey } from "../idempotency.ts";
import type { Payments } from "../payments/stripe.ts";
import { createOrder } from "./create-order.ts";
import { findOrder, toOrder } from "./order-shape.ts";

/* Order IDs are UUIDs; anything longer can't match, so it is not sent to the database. */
const MAX_ID_LENGTH = 64;

export function ordersRouter(db: Db, payments: Payments): Router {
  const router = Router();

  /* B3, Q-051: 201 for a new order; the same key again returns the same order and URL with 200. */
  router.post("/orders", async (req, res) => {
    const key = idempotencyKey(req);
    const request = validate(createOrderRequestSchema, req.body);
    const { body, created } = await createOrder(db, payments, request, key, res.get(REQUEST_ID_HEADER));
    res.status(created ? 201 : 200).json(body);
  });

  /* B3: the checkout page polls this until B4's webhook confirms the order (Q-001); pending_payment until then.
     Order IDs are random and unguessable until orders belong to signed-in buyers (M5). */
  router.get("/orders/:id", async (req, res) => {
    const { id } = req.params;
    const row = id.length > MAX_ID_LENGTH ? null : await findOrder(db, id);
    if (row === null) throw notFound("Order");
    res.json(toOrder(row));
  });

  return router;
}
