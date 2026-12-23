import { api, ApiRequestError, type TicketOrder } from "@/lib/api";

/* Every page of the signed-in buyer's orders (B6 item 8), or null when nobody is signed in. Other failures
   reach the page's error state. */
export async function loadMyOrders(): Promise<TicketOrder[] | null> {
  const orders: TicketOrder[] = [];
  let cursor: string | undefined;
  try {
    do {
      const page = await api.listMyOrders({ limit: 100, ...(cursor === undefined ? {} : { cursor }) });
      orders.push(...page.items);
      cursor = page.nextCursor ?? undefined;
    } while (cursor !== undefined);
  } catch (error) {
    if (error instanceof ApiRequestError && error.error.code === "NOT_AUTHENTICATED") return null;
    throw error;
  }
  return orders;
}

/* An event is past once its last date has ended; the times are UTC instants, so the split is the same in
   every time zone, Europe/Oslo included. */
const endOf = ({ event }: TicketOrder) => Math.max(...event.dates.map((d) => Date.parse(d.endsAt)));
/* When the order's evening starts, for sorting: Upcoming soonest first, Past most recent first. */
const startOf = ({ order, event }: TicketOrder) =>
  Date.parse(event.dates.find((d) => d.id === order.dateId)?.startsAt ?? "");

export function splitOrders(orders: TicketOrder[], now: number) {
  const byStart = (a: TicketOrder, b: TicketOrder) => startOf(a) - startOf(b);
  return {
    upcoming: orders.filter((o) => endOf(o) >= now).sort(byStart),
    past: orders.filter((o) => endOf(o) < now).sort((a, b) => byStart(b, a)),
  };
}
