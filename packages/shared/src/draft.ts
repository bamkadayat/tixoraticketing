import { z } from "zod";
import { categorySchema, citySchema, isoDateTime, moneySchema } from "./common.ts";
import { eventStatusSchema, venueSchema } from "./event.ts";

const after = (later: string | undefined, earlier: string | undefined) =>
  later === undefined || earlier === undefined || Date.parse(later) > Date.parse(earlier);

/* One schema per editor step; the editor validates each step before Continue (F7-AC3). */
export const basicsStepSchema = z.object({
  title: z.string().trim().min(1).max(120),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes"),
  description: z.string().trim().min(1),
  highlights: z.array(z.string().trim().min(1)).max(4),
  category: categorySchema,
  genre: z.string().trim().min(1).optional(),
});

const draftDateSchema = z
  .object({
    id: z.string().optional(),
    doorsAt: isoDateTime.optional(),
    startsAt: isoDateTime,
    endsAt: isoDateTime,
  })
  .refine((d) => after(d.endsAt, d.startsAt), { error: "End must be after start", path: ["endsAt"] })
  .refine((d) => d.doorsAt === undefined || !after(d.doorsAt, d.startsAt), {
    error: "Doors must open before the start",
    path: ["doorsAt"],
  });
export const datesStepSchema = z.object({ dates: z.array(draftDateSchema).min(1) });

/* With `venueId` the organizer picked an existing venue; without it, the API adds a new one. */
export const venueStepSchema = z.object({
  venueId: z.string().optional(),
  name: z.string().trim().min(1),
  address: z.string().trim().min(1),
  city: citySchema,
  postalCode: z.string().regex(/^\d{4}$/, "Four digits"),
});

const draftTierSchema = z
  .object({
    id: z.string().optional(),
    name: z.string().trim().min(1),
    price: moneySchema.extend({ amount: z.int().nonnegative() }),
    quantity: z.int().positive(),
    salesStart: isoDateTime.optional(),
    salesEnd: isoDateTime.optional(),
  })
  .refine((t) => after(t.salesEnd, t.salesStart), {
    error: "Sales must end after they start",
    path: ["salesEnd"],
  });
export const ticketsStepSchema = z.object({ tiers: z.array(draftTierSchema).min(1) });

export const mediaStepSchema = z.object({
  coverImage: z.string().min(1),
  coverAlt: z.string().trim().min(1),
});

export const accessibilityStepSchema = venueSchema.shape.accessibility;

export const draftStepSchemas = {
  basics: basicsStepSchema,
  dates: datesStepSchema,
  venue: venueStepSchema,
  tickets: ticketsStepSchema,
  media: mediaStepSchema,
  accessibility: accessibilityStepSchema,
};
export type DraftStep = keyof typeof draftStepSchemas;
export type DraftStepData = { [S in DraftStep]: z.infer<(typeof draftStepSchemas)[S]> };

/* A new event, or an edit of an existing one, saved step by step (F7-AC4). */
export const eventDraftSchema = z.object({
  id: z.string(),
  status: eventStatusSchema,
  savedAt: isoDateTime,
  basics: basicsStepSchema.optional(),
  dates: datesStepSchema.optional(),
  venue: venueStepSchema.optional(),
  tickets: ticketsStepSchema.optional(),
  media: mediaStepSchema.optional(),
  accessibility: accessibilityStepSchema.optional(),
  /* Tickets sold per tier id: in edit mode a tier's quantity can't go below this (F7-AC7). */
  soldByTier: z.record(z.string(), z.int().nonnegative()),
});
export type EventDraft = z.infer<typeof eventDraftSchema>;

/* Publish now, or at a later UTC time (status "scheduled"). */
export const publishWhenSchema = z.union([z.literal("now"), isoDateTime]);
export type PublishWhen = z.infer<typeof publishWhenSchema>;
