"use client";

import { useId, useRef, useState } from "react";
import { userSchema } from "@tixora/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

type EmailFormProps = {
  /* Where the link leads after sign-in, already checked by safeNext (B6-AC4). */
  next: string | null;
  onSent: (email: string) => void;
};

type Problem = "invalid" | "failed" | null;

const messages = {
  invalid: "Enter an email address like name@example.no.",
  failed: "We couldn't send the link. Try again.",
};

/* F10-AC2: checked on submit, the error is linked to the field, and the button can't send twice.
   onSubmit, not a form action: state set inside an action waits for it to finish, so the button
   wouldn't show as pending. */
export function EmailForm({ next, onSent }: EmailFormProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const sending = useRef(false);
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<Problem>(null);

  async function send() {
    if (sending.current) return;
    const address = email.trim();
    if (!userSchema.shape.email.safeParse(address).success) {
      setProblem("invalid");
      inputRef.current?.focus();
      return;
    }
    sending.current = true;
    setPending(true);
    setProblem(null);
    try {
      await api.requestMagicLink(address, next ?? undefined);
      onSent(address);
    } catch {
      setProblem("failed");
    } finally {
      sending.current = false;
      setPending(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void send();
      }}
    >
      <label htmlFor={`${id}-email`} className="block font-semibold text-primary">
        Email address
      </label>
      <Input
        ref={inputRef}
        id={`${id}-email`}
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.no"
        value={email}
        aria-invalid={problem === "invalid"}
        aria-describedby={problem === null ? `${id}-hint` : `${id}-error ${id}-hint`}
        onChange={(event) => {
          setEmail(event.target.value);
        }}
        className="mt-2 h-12 border-gray-400 bg-white px-4 text-base text-primary placeholder:text-muted md:text-base"
      />
      {problem === null ? null : (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-danger">
          {messages[problem]}
        </p>
      )}
      <Button type="submit" disabled={pending} className="mt-4 h-12 w-full text-base font-semibold">
        {pending ? "Sending…" : "Email me a sign-in link"}
      </Button>
      <p id={`${id}-hint`} className="mt-3 text-center text-sm text-muted">
        No password needed. The link works once.
      </p>
    </form>
  );
}
