import { z } from "zod";
import { categorySchema, citySchema, isoDateTime, moneySchema } from "./common.ts";

export const venueSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z.string(),
  city: citySchema,
  postalCode: z.string(),
  lat: z.number(),
  lng: z.number(),
  accessibility: z.object({
    stepFree: z.boolean(),
    hearingLoop: z.boolean(),
    accessibleToilet: z.boolean(),
    quietZone: z.boolean(),
    notes: z.string().optional(),
  }),
});
export type Venue = z.infer<typeof venueSchema>;

export const ticketTierSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: moneySchema,
  quantity: z.int().nonnegative(),
  sold: z.int().nonnegative(),
  salesStart: isoDateTime.optional(),
  salesEnd: isoDateTime.optional(),
});
export type TicketTier = z.infer<typeof ticketTierSchema>;

/* One evening of an event; a multi-day festival has several. */
export const eventDateSchema = z.object({
  id: z.string(),
  doorsAt: isoDateTime.optional(),
  startsAt: isoDateTime,
  endsAt: isoDateTime,
  remaining: z.int().nonnegative(),
});
export type EventDate = z.infer<typeof eventDateSchema>;

export const eventStatusSchema = z.enum(["draft", "scheduled", "on_sale", "paused", "sold_out", "ended"]);
export type EventStatus = z.infer<typeof eventStatusSchema>;

export const eventSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  category: categorySchema,
  genre: z.string().optional(),
  highlights: z.array(z.string()),
  coverImage: z.string(),
  /* Required alt text for the one cover image (Q-030). */
  coverAlt: z.string().trim().min(1),
  venue: venueSchema,
  dates: z.array(eventDateSchema).min(1),
  tiers: z.array(ticketTierSchema).min(1),
  organizerId: z.string(),
  status: eventStatusSchema,
  /* When the event went public, or will (status "scheduled"). Drives "New" (Q-026) and F7-AC8 (Q-033). */
  publishedAt: isoDateTime.optional(),
  ageLimit: z.int().nonnegative().optional(),
  timeZone: z.literal("Europe/Oslo"),
  currency: z.literal("NOK"),
});
export type Event = z.infer<typeof eventSchema>;

export const organizerSchema = z.object({
  id: z.string(),
  name: z.string(),
  /* Switched on by the owner after a review: the "Verified organizer" badge (Q-035). */
  verified: z.boolean(),
});
export type Organizer = z.infer<typeof organizerSchema>;
