import { MapPinIcon } from "lucide-react";
import { citySchema } from "@tixora/shared";

type LocationSelectProps = { disabled: boolean };

/* A native select, so the form works without JavaScript. "Near me" (first, so the default) and
   "All of Norway" both send an empty city; the data-near marker tells the script which one was picked
   (F1-AC2). No defaultValue: with two empty values React would select the last one. */
export function LocationSelect({ disabled }: LocationSelectProps) {
  return (
    <div className="relative flex items-center sm:w-44">
      <label htmlFor="hero-city" className="sr-only">
        Location
      </label>
      <MapPinIcon aria-hidden className="pointer-events-none absolute left-3 size-4 text-action" />
      <select
        id="hero-city"
        name="city"
        disabled={disabled}
        className="h-11 w-full rounded-control bg-white pr-3 pl-9 text-base font-medium text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <option value="" data-near="">
          Near me
        </option>
        <option value="">All of Norway</option>
        {citySchema.options.map((city) => (
          <option key={city} value={city}>
            {city}
          </option>
        ))}
      </select>
    </div>
  );
}
