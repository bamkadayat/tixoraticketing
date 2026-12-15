import type { Order, Ticket } from "@tixora/shared";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/* A code like "TX-8LN3-15" (mockup 11): four random characters, then the ticket's number. */
function ticketCode(index: number): string {
  let middle = "";
  for (let i = 0; i < 4; i += 1) middle += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)] ?? "X";
  return `TX-${middle}-${String(index + 1).padStart(2, "0")}`;
}

/* One ticket per admission in the order. */
export function issueTickets(
  order: Order,
  tierName: (tierId: string) => string,
  holderName: string,
): Ticket[] {
  const names = order.lines.flatMap((line) =>
    Array.from({ length: line.quantity }, () => tierName(line.tierId)),
  );
  return names.map((name, i) => ({
    id: `${order.id}-${String(i + 1)}`,
    orderId: order.id,
    code: ticketCode(i),
    tierName: name,
    holderName,
    status: "valid",
  }));
}
