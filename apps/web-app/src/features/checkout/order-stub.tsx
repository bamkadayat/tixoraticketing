import type { Event, Order } from "@tixora/shared";
import { Perforation } from "@/components/common/perforation";
import { AccentBar } from "@/features/checkout/accent-bar";
import { orderItems, receiptText } from "@/features/checkout/order-details";
import { orderRef } from "@/lib/format";
import { StubActions } from "@/features/checkout/stub-actions";

type OrderStubProps = { event: Event; order: Order };

/* The ticket stub (mockup 07): order number and lines, a dashed tear line, the CONFIRMED stamp with
   download and print, and punched holes along the bottom (R-DESIGN-6). Grey, so the white holes show. */
export function OrderStub({ event, order }: OrderStubProps) {
  return (
    <section className="relative flex flex-col gap-6 rounded-card bg-gray-50 px-6 pt-6 pb-9 sm:flex-row sm:items-center md:px-8">
      <div className="min-w-0 flex-1">
        <h2 className="flex flex-col">
          <span className="text-sm font-bold tracking-widest text-muted uppercase">Order</span>{" "}
          <span className="font-heading text-3xl font-bold break-all text-blue-dark">
            #{orderRef(order.id)}
          </span>
        </h2>
        <ul className="mt-4 flex flex-col gap-2">
          {orderItems(event, order).map((item) => (
            <li key={item.tierId} className="flex gap-3">
              <AccentBar index={item.index} />
              {item.quantity} × {item.name}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col items-center gap-4 border-t-2 border-dashed border-gray-200 pt-6 sm:border-t-0 sm:border-l-2 sm:pt-0 sm:pl-8">
        <p className="relative flex size-32 -rotate-12 items-center justify-center rounded-full border-4 border-blue-dark">
          <span
            aria-hidden="true"
            className="absolute inset-1.5 rounded-full border-2 border-dashed border-blue-dark"
          />
          <span className="font-heading text-sm font-extrabold tracking-wider text-blue-dark uppercase">
            Confirmed
          </span>
        </p>
        <StubActions orderId={orderRef(order.id)} receipt={receiptText(event, order)} />
      </div>
      <Perforation />
    </section>
  );
}
