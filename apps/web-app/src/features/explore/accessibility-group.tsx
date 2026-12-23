import type { EventFilters } from "@tixora/shared";
import { legendClass } from "@/features/explore/filter-classes";
import { SquareChoice } from "@/features/explore/square-choice";

type AccessibilityGroupProps = { filters: EventFilters };

const options = [
  { name: "stepFree", label: "Step-free access" },
  { name: "hearingLoop", label: "Hearing loop" },
  { name: "quiet", label: "Quiet / low-sensory" },
] as const;

/* A checked box sends "true"; an unchecked one is left out of the URL. */
export function AccessibilityGroup({ filters }: AccessibilityGroupProps) {
  return (
    <fieldset>
      <legend className={legendClass}>Accessibility</legend>
      <div className="mt-3 grid gap-2.5">
        {options.map((option) => (
          <SquareChoice
            key={option.name}
            type="checkbox"
            name={option.name}
            value="true"
            label={option.label}
            checked={filters[option.name] === true}
          />
        ))}
      </div>
    </fieldset>
  );
}
