/* Only routes that exist (#284). Support, Pricing, Categories and social links arrive with their pages. */
export const footerColumns = [
  {
    title: "Explore",
    links: [
      { href: "/events", label: "All events" },
      { href: "/events?view=calendar", label: "Calendar" },
      { href: "/#cities-heading", label: "Popular cities" },
    ],
  },
  {
    title: "Organizers",
    links: [
      { href: "/organizer/events/new", label: "Create an event" },
      { href: "/organizer", label: "Dashboard" },
      { href: "/organizer/check-in", label: "Check-in app" },
    ],
  },
];

export type FooterColumn = (typeof footerColumns)[number];

/* Visible focus on navy: a sky outline, well above 3:1 against primary. */
export const footerFocus =
  "outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky focus-visible:outline-solid";
