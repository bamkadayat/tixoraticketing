import type { TicketTier } from "@tixora/shared";
import { QuantityStepper } from "@/components/common/quantity-stepper";
import { AccentBar } from "@/features/checkout/accent-bar";
import { formatMoney } from "@/lib/format";

type TierRowProps = {
  tier: TicketTier;
  index: number;
  /* The smaller of the tier's stock and the evening's remaining tickets. */
  left: number;
  value: number;
  max: number;
  onChange: (value: number) => void;
};

/* One tier with its price, what is left and a stepper. A sold-out tier is disabled and says so. The
   stepper's buttons show no focus in Chrome, so this row adds the outline until the shared fix lands. */
const focus =
  "[&_button:focus-visible]:outline-3 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-blue-dark [&_button:focus-visible]:outline-solid";

export function TierRow({ tier, index, left, value, max, onChange }: TierRowProps) {
  const soldOut = left <= 0;
  return (
    <li
      className={`${focus} flex items-center gap-3 rounded-card border px-4 py-4 ${value > 0 ? "border-action" : "border-gray-200"} ${soldOut ? "bg-gray-50" : ""}`}
    >
      <AccentBar index={index} />
      <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-4">
        <p className={`font-heading text-lg font-bold ${soldOut ? "text-muted" : ""}`}>{tier.name}</p>
        <p className="sm:text-right">
          <span className="font-heading font-bold">{formatMoney(tier.price)}</span>
          <span className="block text-sm text-muted">
            {soldOut ? "Sold out" : `${left.toLocaleString("nb-NO")} left`}
          </span>
        </p>
      </div>
      <QuantityStepper
        label={`${tier.name} tickets`}
        value={value}
        max={max}
        onChange={onChange}
        disabled={soldOut}
      />
    </li>
  );
}
