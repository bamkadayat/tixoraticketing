"use client";

import { useId, useState, type SubmitEvent } from "react";
import type { Attendee } from "@tixora/shared";
import { DetailField } from "@/features/checkout/detail-field";
import type { Field, useAttendee } from "@/features/checkout/use-attendee";

type DetailsFormProps = {
  id: string;
  form: ReturnType<typeof useAttendee>;
  terms: boolean;
  onPay: (attendee: Attendee) => void;
};

const names: Record<Field, string> = { name: "Full name", email: "Email for tickets", phone: "Phone" };

/* Step 2's details (mockup 06b). Pay, in the summary card with the terms, submits this form. Without
   the terms nothing is sent (F4-AC6, the reason shows by Pay); with them every field is checked, and a
   failed submit lists the fields to fix and moves focus to the first one (R-A11Y-3). */
export function DetailsForm({ id, form, terms, onPay }: DetailsFormProps) {
  const headingId = useId();
  /* The fields to fix as of the last submit. Its text never changes while typing, so it isn't
     announced again; it goes away once every field in it is fixed. */
  const [summary, setSummary] = useState<Field[]>([]);
  const { values, errors, change, blur } = form;
  const showSummary = summary.some((name) => errors[name] !== undefined);

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!terms) return;
    const result = form.check();
    setSummary("invalid" in result ? result.invalid : []);
    if ("attendee" in result) onPay(result.attendee);
    else (event.currentTarget.elements.namedItem(result.invalid[0] ?? "name") as HTMLElement).focus();
  };

  const field = (name: Field) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (value: string) => {
      change(name, value);
    },
    onBlur: () => {
      blur(name);
    },
  });

  return (
    <form id={id} noValidate onSubmit={submit} aria-labelledby={headingId} className="flex flex-col gap-4">
      <div>
        <h2 id={headingId} className="font-heading text-xl font-bold">
          Your details
        </h2>
        <p className="mt-1 text-sm text-muted">Fields marked * are required.</p>
      </div>
      {showSummary ? (
        <p role="alert" className="font-semibold text-danger">
          Check {summary.length === 1 ? "this field" : `${String(summary.length)} fields`}:{" "}
          {summary.map((name) => names[name]).join(", ")}.
        </p>
      ) : null}
      <div className="grid gap-x-5 gap-y-3 md:grid-cols-2">
        <DetailField label="Full name" type="text" autoComplete="name" required {...field("name")} />
        <DetailField
          label="Email for tickets"
          type="email"
          autoComplete="email"
          required
          help="We use this for your order and tickets."
          {...field("email")}
        />
      </div>
      <DetailField
        label={
          <>
            Phone <span className="font-normal text-muted">(optional, for event updates)</span>
          </>
        }
        type="tel"
        autoComplete="tel"
        placeholder="+47"
        {...field("phone")}
      />
    </form>
  );
}
