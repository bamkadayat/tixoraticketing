import type { Ticket } from "@tixora/shared";
import { QrCode } from "@/components/common/qr-code";

type TicketPassProps = { ticket: Ticket };

/* One pass (F5-AC3): the QR, whose name includes the code, then the code as text for when the scanner
   can't read the screen. The QR's quiet zone is part of its white SVG, so it scans on any background. */
export function TicketPass({ ticket }: TicketPassProps) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <QrCode code={ticket.code} className="w-full max-w-72" />
      <p className="text-2xl font-bold tracking-widest">{ticket.code}</p>
      <p className="text-muted">
        {ticket.tierName} · {ticket.holderName}
      </p>
      {ticket.status === "used" ? (
        <span className="rounded-control border border-gray-200 bg-gray-50 px-2.5 py-1 text-sm font-semibold">
          Used
        </span>
      ) : null}
    </div>
  );
}
