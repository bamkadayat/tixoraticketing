import { releaseExpiredHolds, type Db } from "@tixora/db";
import { eventFiltersSchema, pageQuerySchema, quoteRequestSchema, type Organizer } from "@tixora/shared";
import { Router } from "express";
import { notFound, validate } from "../../middleware/errors.ts";
import { eventSelect, toEvent } from "./event-shape.ts";
import { listEvents } from "./list.ts";
import { quoteCart } from "./quote.ts";

/* IDs and slugs are short (Q-049); anything longer can't match, so it is not sent to the database. */
const MAX_ID_LENGTH = 64;

export function eventsRouter(db: Db): Router {
  const router = Router();

  /* Q-004, Q-005: Explore's filters, sort and keyset pagination, all in SQL (R-DB). */
  router.get("/events", async (req, res) => {
    const filters = validate(eventFiltersSchema, req.query);
    res.json(await listEvents(db, filters, validate(pageQuerySchema, req.query)));
  });

  /* Q-018: public links use the slug, the API also accepts the ID. Drafts are private to their organizer. */
  router.get("/events/:idOrSlug", async (req, res) => {
    const { idOrSlug } = req.params;
    if (idOrSlug.length > MAX_ID_LENGTH) throw notFound("Event");
    const find = () =>
      db.event.findFirst({
        where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }], status: { not: "draft" } },
        select: eventSelect,
      });
    const row = await find();
    if (row === null) throw notFound("Event");
    /* B2-AC3: expired holds on these dates go back on sale before the page shows what is left. */
    const dateIds = row.dates.map((d) => d.id);
    const released = dateIds.length > 0 && (await releaseExpiredHolds(db, dateIds)) > 0;
    const fresh = released ? await find() : row;
    res.json(toEvent(fresh ?? row));
  });

  /* Q-040 */
  router.get("/organizers/:id", async (req, res) => {
    const { id } = req.params;
    if (id.length > MAX_ID_LENGTH) throw notFound("Organizer");
    const organizer: Organizer | null = await db.organizer.findUnique({
      where: { id },
      select: { id: true, name: true, verified: true },
    });
    if (organizer === null) throw notFound("Organizer");
    res.json(organizer);
  });

  /* Q-041: writes nothing, so no Idempotency-Key. */
  router.post("/quotes", async (req, res) => {
    res.json(await quoteCart(db, validate(quoteRequestSchema, req.body)));
  });

  return router;
}
