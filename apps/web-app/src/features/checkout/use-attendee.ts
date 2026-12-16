"use client";

import { useState } from "react";
import { attendeeSchema, type Attendee } from "@tixora/shared";
import type { Prefill } from "@/features/checkout/load-payment";

export type Field = "name" | "email" | "phone";
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

const messages = { name: "Enter your full name", email: "Enter a valid email address" };
const fields: Field[] = ["name", "email", "phone"];

/* Phone is optional: an empty phone is left out, so it never fails (attendeeSchema, Q-010). */
function fieldError(field: Field, value: string): string | undefined {
  if (field === "phone") return undefined;
  return attendeeSchema.shape[field].safeParse(value).success ? undefined : messages[field];
}

const toAttendee = ({ name, email, phone }: Values): Attendee => ({
  name: name.trim(),
  email: email.trim(),
  phone: phone.trim() === "" ? undefined : phone.trim(),
});

/* The details form's values and errors (R-A11Y-3). A field is checked when it loses focus, and again
   while typing once it shows an error, so the error clears as soon as it is fixed. */
export function useAttendee(prefill: Prefill) {
  const [values, setValues] = useState<Values>({ ...prefill, phone: "" });
  const [errors, setErrors] = useState<Errors>({});

  const set = (field: Field, value: string) => {
    const error = fieldError(field, value.trim());
    setErrors(({ [field]: _old, ...rest }) => (error === undefined ? rest : { ...rest, [field]: error }));
  };
  const change = (field: Field, value: string) => {
    setValues((now) => ({ ...now, [field]: value }));
    if (errors[field] !== undefined) set(field, value);
  };
  const blur = (field: Field) => {
    set(field, values[field]);
  };
  /* On submit: every field at once. Returns the details, or the fields to fix in form order. */
  const check = (): { attendee: Attendee } | { invalid: Field[] } => {
    const found: Errors = {};
    for (const field of fields) {
      const error = fieldError(field, values[field].trim());
      if (error !== undefined) found[field] = error;
    }
    setErrors(found);
    const invalid = fields.filter((field) => field in found);
    return invalid.length > 0 ? { invalid } : { attendee: toAttendee(values) };
  };

  return { values, errors, change, blur, check };
}
