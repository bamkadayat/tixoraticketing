import { z } from "zod";

/* A UTC time as an ISO string, e.g. "2026-01-16T18:00:00Z". Offsets are rejected (Q-006). */
export const isoDateTime = z.iso.datetime();

/* Money in minor units: { amount: 39500, currency: "NOK" } is NOK 395 (Q-006). */
export const moneySchema = z.object({
  amount: z.int(),
  currency: z.literal("NOK"),
});
export type Money = z.infer<typeof moneySchema>;

/* One role per user, cumulative: an organizer can do everything an attendee can, the owner everything (Q-052). */
export const roleSchema = z.enum(["attendee", "organizer", "owner"]);
export type Role = z.infer<typeof roleSchema>;

/* The five Explore cities (Q-016). */
export const citySchema = z.enum(["Oslo", "Bergen", "Trondheim", "Stavanger", "Tromsø"]);
export type City = z.infer<typeof citySchema>;

/* One category list for every screen (Q-023). Labels such as "Jazz" go in `genre`. */
export const categorySchema = z.enum([
  "concert",
  "club_night",
  "festival",
  "conference",
  "arts_culture",
  "food_drink",
]);
export type Category = z.infer<typeof categorySchema>;
