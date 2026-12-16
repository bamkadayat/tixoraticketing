import type { Event } from "@tixora/shared";
import { formatDate } from "@/lib/format";

type EveningPickerProps = { event: Event; dateId: string; onChange: (dateId: string) => void };

/* Native radios in a fieldset, so arrow keys move between evenings. A sold-out evening is disabled
   and says so in its label. */
export function EveningPicker({ event, dateId, onChange }: EveningPickerProps) {
  return (
    <fieldset>
      <legend className="mb-3 font-semibold">Choose an evening</legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {event.dates.map((date) => (
          <label
            key={date.id}
            className="flex cursor-pointer items-center justify-between gap-2 rounded-card border-2 border-gray-200 px-4 py-3 has-checked:border-action has-disabled:cursor-not-allowed has-disabled:bg-gray-50 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue-dark has-focus-visible:outline-solid sm:flex-col sm:items-start sm:justify-start sm:gap-0"
          >
            <input
              type="radio"
              name="evening"
              value={date.id}
              checked={date.id === dateId}
              disabled={date.remaining === 0}
              onChange={() => {
                onChange(date.id);
              }}
              className="sr-only"
            />
            <span className="font-heading font-bold">{formatDate(date.startsAt, event.timeZone)}</span>
            <span className="text-sm font-semibold text-blue-dark">
              {date.remaining === 0 ? "Sold out" : `${date.remaining.toLocaleString("nb-NO")} left`}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
