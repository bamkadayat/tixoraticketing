import { Check } from "lucide-react";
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

/* One tier with its price, what is left and a stepper, between dividers (Q-042). A chosen tier gets an
   action check next to its name, besides its count; the check's space is kept so nothing shifts. A
   sold-out tier is disabled and says so. */
export function TierRow({ tier, index, left, value, max, onChange }: TierRowProps) {
  const soldOut = left <= 0;
  return (
    <li className="flex items-center gap-3 py-5">
      <AccentBar index={index} />
      <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-4">
        <p
          className={`flex items-center gap-2 font-heading text-lg font-bold ${soldOut ? "text-muted" : ""}`}
        >
          {tier.name}
          <Check
            className={`size-5 shrink-0 text-action ${value > 0 ? "" : "invisible"}`}
            aria-hidden="true"
          />
        </p>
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
