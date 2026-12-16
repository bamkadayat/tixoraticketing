import type { Event } from "@tixora/shared";
import { api, type MyTickets, type MyTicketsTab, type TicketOrder } from "@/lib/api";
import { OrdersPanel } from "@/features/my-tickets/orders-panel";
import { SavedPanel } from "@/features/my-tickets/saved-panel";
import { TicketTabs } from "@/features/my-tickets/ticket-tabs";

type TicketsContentProps = { tab: MyTicketsTab };

const ordersOf = (result: MyTickets): TicketOrder[] => (result.tab === "saved" ? [] : result.orders);
const eventsOf = (result: MyTickets): Event[] => (result.tab === "saved" ? result.events : []);
const counted = (count: number, word: string) => `${String(count)} ${word}${count === 1 ? "" : "s"}`;

function orderSummary(orders: TicketOrder[]): string {
  const tickets = orders.reduce((sum, o) => sum + o.tickets.length, 0);
  return `${counted(tickets, "ticket")} in ${counted(orders.length, "order")}`;
}

/* All three tabs load on the server at once, so every tab shows its count and switching is instant.
   Orders confirmed in checkout live in the server's mock, so this must not run in the browser. */
export async function TicketsContent({ tab }: TicketsContentProps) {
  const [upcomingResult, pastResult, savedResult] = await Promise.all([
    api.listMyTickets("upcoming"),
    api.listMyTickets("past"),
    api.listMyTickets("saved"),
  ]);
  const upcoming = ordersOf(upcomingResult);
  const past = ordersOf(pastResult);
  const saved = eventsOf(savedResult);
  return (
    /* A new tab in the URL from a link (not from the tabs) starts the tabs over on that tab. */
    <TicketTabs
      key={tab}
      initial={tab}
      panels={{
        upcoming: {
          label: "Upcoming",
          count: upcoming.length,
          summary: orderSummary(upcoming),
          content: <OrdersPanel tab="upcoming" orders={upcoming} />,
        },
        past: {
          label: "Past",
          count: past.length,
          summary: orderSummary(past),
          content: <OrdersPanel tab="past" orders={past} />,
        },
        saved: {
          label: "Saved",
          count: saved.length,
          summary: counted(saved.length, "saved event"),
          content: <SavedPanel events={saved} />,
        },
      }}
    />
  );
}
