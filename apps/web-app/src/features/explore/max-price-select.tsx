import { useId } from "react";
import { formatMoney } from "@/lib/format";

type MaxPriceSelectProps = { value: number | undefined };

/* The price filter without JavaScript, which the slider needs. NOK 200, 300, 500 and 1 000 in øre,
   like Money. A value from the URL that is not a step is shown too, so the select always matches the URL. */
const steps = [20000, 30000, 50000, 100000];

export function MaxPriceSelect({ value }: MaxPriceSelectProps) {
  const id = useId();
  const amounts =
    value === undefined || steps.includes(value) ? steps : [...steps, value].sort((a, b) => a - b);
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-base text-primary">
        Max price
      </label>
      <select
        id={id}
        name="maxPrice"
        defaultValue={value === undefined ? "" : String(value)}
        className="h-11 rounded-control border border-gray-400 bg-white px-3 text-base text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring"
      >
        <option value="">Any price</option>
        {amounts.map((amount) => (
          <option key={amount} value={String(amount)}>
            Up to {formatMoney({ amount, currency: "NOK" })}
          </option>
        ))}
      </select>
    </div>
  );
}
