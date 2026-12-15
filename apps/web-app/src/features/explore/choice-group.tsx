import { controlClass, legendClass } from "@/features/explore/filter-classes";

type Choice = { value: string; label: string };

type ChoiceGroupProps = {
  legend: string;
  name: string;
  allLabel: string;
  choices: Choice[];
  value: string | undefined;
};

/* One value per group: the filter contract has a single category and a single city (Q-005). "All …"
   sends an empty value, which means "not set" (Q-037). */
export function ChoiceGroup({ legend, name, allLabel, choices, value }: ChoiceGroupProps) {
  return (
    <fieldset>
      <legend className={legendClass}>{legend}</legend>
      <div className="mt-3 grid gap-2.5">
        {[{ value: "", label: allLabel }, ...choices].map((choice) => (
          <label key={choice.value} className="flex items-center gap-3 text-base text-primary">
            <input
              type="radio"
              name={name}
              value={choice.value}
              defaultChecked={(value ?? "") === choice.value}
              className={controlClass}
            />
            {choice.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
