"use client";

import { useId, useRef, useState } from "react";
import { attendeeSchema } from "@tixora/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Result = "idle" | "invalid" | "closed";

/* There is no signup API yet, so this form sends nothing. A function action means the form cannot post
   the address anywhere, even before JavaScript loads. A valid address only gets the honest "not open
   yet" note, never a success message. */
export function FooterSignupForm() {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [result, setResult] = useState<Result>("idle");

  function check() {
    if (attendeeSchema.shape.email.safeParse(email.trim()).success) {
      setResult("closed");
    } else {
      setResult("invalid");
      inputRef.current?.focus();
    }
  }

  return (
    <form action={check} noValidate className="mt-6 w-full max-w-md">
      <div className="flex flex-col gap-2 rounded-control bg-white p-1.5 sm:flex-row">
        <label htmlFor={`${id}-email`} className="sr-only">
          Email for event updates
        </label>
        <Input
          ref={inputRef}
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Your email address"
          value={email}
          aria-invalid={result === "invalid"}
          aria-describedby={`${id}-note`}
          onChange={(event) => {
            setEmail(event.target.value);
          }}
          className="h-11 min-w-0 flex-1 rounded-control border-0 text-base text-primary placeholder:text-muted md:text-base"
        />
        <Button type="submit" className="h-11 rounded-control px-6 text-base font-semibold">
          Subscribe
        </Button>
      </div>
      <p id={`${id}-note`} role="status" className="mt-2 min-h-6 text-sm text-white">
        {result === "invalid" ? "Enter an email address like name@example.com." : null}
        {result === "closed"
          ? "Signup isn't open yet, so we haven't saved your email. Check back soon."
          : null}
      </p>
    </form>
  );
}
