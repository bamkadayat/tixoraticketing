import { useId, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import type { Field } from "@/features/checkout/use-attendee";

type DetailFieldProps = {
  name: Field;
  label: ReactNode;
  type: "text" | "email" | "tel";
  autoComplete: string;
  required?: boolean;
  value: string;
  error: string | undefined;
  onChange: (value: string) => void;
  onBlur: () => void;
};

/* One labelled field of the details form. Its error sits under it and is linked with
   aria-describedby, so a screen reader reads it with the field (R-A11Y-3). The error line keeps its
   height when empty: an error shown on blur must not move what the buyer is about to click. */
export function DetailField({ name, label, error, onChange, ...input }: DetailFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <Input
        id={id}
        name={name}
        aria-invalid={error !== undefined}
        aria-describedby={error === undefined ? undefined : errorId}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        className="h-11 rounded-control bg-white px-3 text-base md:text-base"
        {...input}
      />
      <p id={errorId} className="min-h-5 text-sm leading-5 font-semibold text-danger">
        {error}
      </p>
    </div>
  );
}
