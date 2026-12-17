import type { Category, EventStatus } from "../generated/enums.ts";
import type { VenueId } from "./places.ts";

/* [name, price in NOK, quantity per date, sold] */
type TierRow = [string, number, number, number];

/* One mock event in the fixtures' short form; seed.ts builds the table rows from it. */
export type EventRow = {
  id: string;
  slug: string;
  title: string;
  category: Category;
  genre?: string;
  venueId: VenueId;
  status: EventStatus;
  organizerId: "org-nordlys" | "org-fjord";
  coverAlt: string;
  /* Defaults to 1 October 2026 for published events; drafts have none. */
  publishedAt?: string;
  ageLimit?: number;
  /* UTC start times; each date lasts three hours. */
  starts: string[];
  tiers: TierRow[];
};
