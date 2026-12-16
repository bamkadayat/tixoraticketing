import type { Event } from "@tixora/shared";
import { formatDate } from "@/lib/format";

type EveningPickerProps = { event: Event; dateId: string; onChange: (dateId: string) => void };

/* A segmented control (Q-042) built from native radios in a fieldset, so arrow keys move between
   evenings; the segments wrap on narrow screens. A sold-out evening is disabled and says so. */
export function EveningPicker({ event, dateId, onChange }: EveningPickerProps) {
  return (
    <fieldset>
      <legend className="mb-3 font-semibold">Choose an evening</legend>
      <div className="flex flex-wrap gap-1 rounded-card border border-gray-200 p-1">
        {event.dates.map((date) => (
          <label
            key={date.id}
            className="flex min-w-28 flex-1 cursor-pointer flex-col items-center rounded-control px-4 py-2 text-center has-checked:bg-action has-checked:text-primary has-disabled:cursor-not-allowed has-disabled:text-muted has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue-dark has-focus-visible:outline-solid"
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
            <span className="text-sm font-semibold">
              {date.remaining === 0 ? "Sold out" : `${date.remaining.toLocaleString("nb-NO")} left`}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
