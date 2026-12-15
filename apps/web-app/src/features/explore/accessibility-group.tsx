import type { EventFilters } from "@tixora/shared";
import { controlClass, legendClass } from "@/features/explore/filter-classes";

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
          <label key={option.name} className="flex items-center gap-3 text-base text-primary">
            <input
              type="checkbox"
              name={option.name}
              value="true"
              defaultChecked={filters[option.name] === true}
              className={controlClass}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
