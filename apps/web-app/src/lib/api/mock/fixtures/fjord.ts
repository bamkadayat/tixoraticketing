import type { EventRow } from "./build.ts";
import { venues } from "./venues.ts";

/* Events by Fjord Live. */
export const fjordEvents: EventRow[] = [
  {
    slug: "blaa-late-techno-all-night",
    coverAlt: "A DJ behind decks in a dark club with green lasers",
    title: "Blå Late: Techno All Night",
    category: "club_night",
    genre: "Techno",
    venue: venues.blaa,
    status: "on_sale",
    organizerId: "org-fjord",
    ageLimit: 20,
    starts: ["2027-02-05T22:00:00Z"],
    tiers: [
      ["Early Bird", 200, 100, 100],
      ["General", 280, 300, 140],
    ],
  },
  {
    slug: "fjordklang-grieg-in-winter",
    coverAlt: "An orchestra on a concert hall stage, seen from the balcony",
    title: "Fjordklang – Grieg in Winter",
    category: "arts_culture",
    genre: "Classical",
    venue: venues.grieghallen,
    status: "on_sale",
    organizerId: "org-fjord",
    starts: ["2027-02-12T18:00:00Z"],
    tiers: [
      ["General", 420, 1000, 300],
      ["Front rows", 690, 200, 150],
    ],
  },
  {
    slug: "trondheim-product-day",
    coverAlt: "A speaker presenting to a full auditorium",
    title: "Trondheim Product Day",
    category: "conference",
    venue: venues.olavshallen,
    status: "on_sale",
    organizerId: "org-fjord",
    starts: ["2027-03-04T08:00:00Z"],
    tiers: [
      ["Standard", 1290, 400, 120],
      ["Student", 490, 100, 20],
    ],
  },
  {
    slug: "stavanger-matfest",
    publishedAt: "2026-12-10T09:00:00Z",
    coverAlt: "Food stalls with long tables of people eating outdoors",
    title: "Stavanger Matfest",
    category: "food_drink",
    venue: venues.tou,
    status: "on_sale",
    organizerId: "org-fjord",
    starts: ["2027-05-22T10:00:00Z"],
    tiers: [
      ["Entry", 150, 800, 210],
      ["Tasting", 450, 200, 60],
    ],
  },
  {
    slug: "folk-paa-tou",
    publishedAt: "2026-12-12T09:00:00Z",
    coverAlt: "A fiddler and a guitarist playing in a former brewery hall",
    title: "Folk på Tou",
    category: "concert",
    genre: "Folk",
    venue: venues.tou,
    status: "on_sale",
    organizerId: "org-fjord",
    starts: ["2027-03-13T19:00:00Z"],
    tiers: [["General", 320, 250, 40]],
  },
];
