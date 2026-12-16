import { useId, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import type { Field } from "@/features/checkout/use-attendee";

type DetailFieldProps = {
  name: Field;
  label: ReactNode;
  type: "text" | "email" | "tel";
  autoComplete: string;
  required?: boolean;
  help?: string;
  placeholder?: string;
  value: string;
  error: string | undefined;
  onChange: (value: string) => void;
  onBlur: () => void;
};

/* One labelled field of the details form. A required field shows a red "*" (the input's `required`
   says it to screen readers). Help and error sit under it and are linked with aria-describedby, so a
   screen reader reads them with the field (R-A11Y-3). The error line keeps its height when empty: an
   error shown on blur must not move what the buyer is about to click. */
export function DetailField({ name, label, help, error, onChange, ...input }: DetailFieldProps) {
  const id = useId();
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  const describedBy = [help === undefined ? null : helpId, error === undefined ? null : errorId];
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-semibold">
        {label}
        {input.required === true ? (
          <span aria-hidden="true" className="text-danger">
            {" "}
            *
          </span>
        ) : null}
      </label>
      <Input
        id={id}
        name={name}
        aria-invalid={error !== undefined}
        aria-describedby={describedBy.filter((d) => d !== null).join(" ") || undefined}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        className="h-11 rounded-control bg-white px-3 text-base placeholder:text-muted md:text-base"
        {...input}
      />
      {help === undefined ? null : (
        <p id={helpId} className="text-sm text-muted">
          {help}
        </p>
      )}
      <p id={errorId} className="min-h-5 text-sm leading-5 font-semibold text-danger">
        {error}
      </p>
    </div>
  );
}
