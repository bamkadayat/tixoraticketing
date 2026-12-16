import { EmptyState } from "@/components/common/empty-state";
import type { TicketOrder } from "@/lib/api";
import { ExploreLink } from "@/features/my-tickets/explore-link";
import { OrderStub } from "@/features/my-tickets/order-stub";

type OrdersPanelProps = { tab: "upcoming" | "past"; orders: TicketOrder[] };

/* Each tab has its own empty state (F5-AC5). */
export function OrdersPanel({ tab, orders }: OrdersPanelProps) {
  if (orders.length === 0) {
    return tab === "upcoming" ? (
      <EmptyState
        title="No upcoming tickets yet"
        description="Tickets you buy show up here, ready to show at the door."
        action={<ExploreLink />}
      />
    ) : (
      <EmptyState title="No past tickets yet" description="Events you have been to show up here." />
    );
  }
  return (
    <ul className="flex flex-col gap-10 md:gap-6">
      {orders.map((ticketOrder) => (
        <li key={ticketOrder.order.id}>
          <OrderStub ticketOrder={ticketOrder} past={tab === "past"} />
        </li>
      ))}
    </ul>
  );
}
