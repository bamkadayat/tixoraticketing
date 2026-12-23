import { Check } from "lucide-react";

type SquareChoiceProps = {
  type: "radio" | "checkbox";
  name: string;
  value: string;
  label: string;
  checked: boolean;
};

/* A native radio or checkbox drawn as a square box with a check, so a screen reader still hears
   "radio, 2 of 6" for the one-choice groups and the form works without JavaScript. */
export function SquareChoice({ type, name, value, label, checked }: SquareChoiceProps) {
  return (
    <label className="flex items-center gap-3 text-base text-primary">
      <span className="relative flex shrink-0">
        <input
          type={type}
          name={name}
          value={value}
          defaultChecked={checked}
          className="peer size-5 appearance-none rounded-checkbox border border-gray-400 bg-white checked:border-blue-dark checked:bg-blue-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-dark"
        />
        <Check
          aria-hidden
          strokeWidth={3}
          className="pointer-events-none absolute inset-0 m-auto hidden size-3.5 text-white peer-checked:block"
        />
      </span>
      {label}
    </label>
  );
}
