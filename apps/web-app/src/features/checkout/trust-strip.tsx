import { Clock, QrCode, Ticket } from "lucide-react";
import { MAX_TICKETS_PER_ORDER } from "@tixora/shared";

const facts = [
  { icon: Clock, text: "Held for 30 minutes once you continue" },
  { icon: Ticket, text: `Up to ${String(MAX_TICKETS_PER_ORDER)} tickets per order` },
  { icon: QrCode, text: "QR tickets for the door" },
];

/* What the booking does, under Continue (Q-042). States only what the product does. */
export function TrustStrip() {
  return (
    <ul aria-label="About your booking" className="flex flex-col gap-2 text-sm text-muted">
      {facts.map(({ icon: Icon, text }) => (
        <li key={text} className="flex items-center gap-2">
          <Icon className="size-4 shrink-0" aria-hidden="true" />
          {text}
        </li>
      ))}
    </ul>
  );
}
