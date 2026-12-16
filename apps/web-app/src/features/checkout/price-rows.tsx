import type { Money, Quote } from "@tixora/shared";
import { formatMoney } from "@/lib/format";

/* Subtotal, fee and total from the API (Q-022). Null while a newer cart is priced: the numbers give way
   to "…", so the total always matches the lines above it; the rows stay, so the card keeps its height.
   Step 2 says what the fee covers (mockup 06b). */
export function PriceRows({ quote, feeNote }: { quote: Quote | null; feeNote?: string }) {
  const updating = quote === null;
  const show = (pick: (q: Quote) => Money) => (quote === null ? "…" : formatMoney(pick(quote)));
  return (
    <dl aria-busy={updating} className="flex flex-col gap-2 text-sm">
      <div className="flex justify-between gap-4 text-muted">
        <dt>Subtotal</dt>
        <dd>{show((q) => q.subtotal)}</dd>
      </div>
      <div className="flex justify-between gap-4 border-b border-gray-200 pb-3 text-muted">
        <dt>
          Service fee
          {feeNote === undefined ? null : <span className="block text-xs">{feeNote}</span>}
        </dt>
        <dd>{show((q) => q.fee)}</dd>
      </div>
      <div className="flex items-baseline justify-between gap-4 pt-2">
        <dt className="text-base font-bold">Total</dt>
        <dd className="font-heading text-3xl font-bold text-blue-dark">
          {updating ? <span className="sr-only">Updating total</span> : null}
          {show((q) => q.total)}
        </dd>
      </div>
    </dl>
  );
}
