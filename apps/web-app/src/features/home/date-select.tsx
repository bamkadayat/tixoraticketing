import { CalendarDays, ChevronDown } from "lucide-react";
import { whenOptions } from "@/features/home/date-range";

type DateSelectProps = { disabled: boolean };

/* A native select like the city one, so it works without JavaScript; Explore then ignores `when`. With
   JavaScript the form turns the choice into `from`/`to`. */
export function DateSelect({ disabled }: DateSelectProps) {
  return (
    <div className="relative flex items-center sm:w-44 sm:border-l sm:border-gray-200">
      <label htmlFor="hero-when" className="sr-only">
        Date
      </label>
      <CalendarDays aria-hidden className="pointer-events-none absolute left-3 size-4 text-action" />
      <select
        id="hero-when"
        name="when"
        disabled={disabled}
        defaultValue="any"
        className="h-11 w-full appearance-none rounded-control bg-white pr-8 pl-9 text-base font-medium text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring"
      >
        {whenOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-3 size-4 text-blue-dark" />
    </div>
  );
}
