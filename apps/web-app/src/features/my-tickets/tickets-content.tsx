import { api, type MyTicketsTab, type TicketOrder } from "@/lib/api";
import { loadMyOrders, splitOrders } from "@/features/my-tickets/my-orders";
import { OrdersPanel } from "@/features/my-tickets/orders-panel";
import { SavedPanel } from "@/features/my-tickets/saved-panel";
import { SignInPrompt } from "@/features/my-tickets/sign-in-prompt";
import { TicketTabs } from "@/features/my-tickets/ticket-tabs";

type TicketsContentProps = { tab: MyTicketsTab };

const counted = (count: number, word: string) => `${String(count)} ${word}${count === 1 ? "" : "s"}`;

function orderSummary(orders: TicketOrder[]): string {
  const tickets = orders.reduce((sum, o) => sum + o.tickets.length, 0);
  return `${counted(tickets, "ticket")} in ${counted(orders.length, "order")}`;
}

/* All three tabs load on the server at once, so every tab shows its count and switching is instant. The
   orders come from the signed-in buyer's session cookie, which only the server forwards. */
export async function TicketsContent({ tab }: TicketsContentProps) {
  const [orders, savedResult] = await Promise.all([loadMyOrders(), api.listMyTickets("saved")]);
  if (orders === null) return <SignInPrompt />;
  const { upcoming, past } = splitOrders(orders, Date.now());
  const saved = savedResult.tab === "saved" ? savedResult.events : [];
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
