import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { FieldErrors } from "@/components/common/date-range-values";

type Field = "from" | "to";
type DayFieldProps = {
  label: string;
  value: string;
  error: string | undefined;
  onChange: (text: string) => void;
};
type DateRangeFieldsProps = {
  texts: Record<Field, string>;
  errors: FieldErrors;
  onChange: (field: Field, text: string) => void;
};

/* One typed date. The error is linked to the field, so it is read with it (R-A11Y-3). */
function DayField({ label, value, error, onChange }: DayFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-1 flex-col gap-1.5">
      <Label htmlFor={id} className="text-muted">
        {label}
      </Label>
      <Input
        id={id}
        value={value}
        placeholder="DD/MM/YYYY"
        inputMode="numeric"
        autoComplete="off"
        aria-invalid={error !== undefined}
        aria-describedby={error === undefined ? undefined : errorId}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        className="h-11 rounded-control px-3 text-base text-primary placeholder:text-muted md:text-base"
      />
      {error !== undefined && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/* "Start date" and "End date" as DD/MM/YYYY, kept in sync with the calendar by the panel. */
export function DateRangeFields({ texts, errors, onChange }: DateRangeFieldsProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:gap-8">
      <DayField
        label="Start date"
        value={texts.from}
        error={errors.from}
        onChange={(text) => {
          onChange("from", text);
        }}
      />
      <DayField
        label="End date"
        value={texts.to}
        error={errors.to}
        onChange={(text) => {
          onChange("to", text);
        }}
      />
    </div>
  );
}
