import type { Event } from "@tixora/shared";

type StockMeterProps = { tiers: Event["tiers"] };

/* Tickets left and "% sold" as visible text, and a progress bar with a name and value (F3-AC3).
   The bar is action on gray-200 (mockup 04); the text carries the number, so color is not the only signal.
   Local bar: the shared Progress drops `value` before Radix sees it, so it has no aria-valuenow
   (fix requested in the PR). */
export function StockMeter({ tiers }: StockMeterProps) {
  const total = tiers.reduce((sum, t) => sum + t.quantity, 0);
  const sold = tiers.reduce((sum, t) => sum + t.sold, 0);
  const percent = total === 0 ? 100 : Math.round((sold / total) * 100);
  const left = total - sold;
  return (
    <div className="flex flex-col gap-2">
      <p className="flex justify-between text-sm">
        <span>{left === 1 ? "1 ticket left" : `${left.toLocaleString("nb-NO")} tickets left`}</span>
        <span className="font-semibold text-blue-dark">{percent}% sold</span>
      </p>
      <div
        role="progressbar"
        aria-label="Tickets sold"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`${String(percent)}% sold`}
        className="h-2 overflow-hidden rounded-full bg-gray-200"
      >
        <div className="h-full bg-action" style={{ width: `${String(percent)}%` }} />
      </div>
    </div>
  );
}
