import { legendClass } from "@/features/explore/filter-classes";
import { SquareChoice } from "@/features/explore/square-choice";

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
          <SquareChoice
            key={choice.value}
            type="radio"
            name={name}
            value={choice.value}
            label={choice.label}
            checked={(value ?? "") === choice.value}
          />
        ))}
      </div>
    </fieldset>
  );
}
