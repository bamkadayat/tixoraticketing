"use client";

import { useEffect, useRef } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResendLink } from "@/features/sign-in/resend-link";

type CheckInboxProps = {
  email: string;
  next: string | null;
  onBack: () => void;
};

/* Shown after the link is sent (F10 "What to build" 2). Focus moves to the heading so screen reader and
   keyboard users land on the new content. */
export function CheckInbox({ email, next, onBack }: CheckInboxProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section
      aria-labelledby="check-inbox-heading"
      className="mt-8 rounded-card border border-gray-200 bg-gray-50 px-6 py-8"
    >
      <Mail className="mx-auto size-10 text-blue-dark" aria-hidden="true" />
      <h2
        id="check-inbox-heading"
        ref={headingRef}
        tabIndex={-1}
        className="mt-4 rounded-control font-heading text-2xl font-bold text-primary"
      >
        Check your inbox
      </h2>
      <p className="mt-2 text-primary">
        We sent a sign-in link to <strong className="wrap-break-word">{email}</strong>. Open it to sign in.
      </p>
      <ResendLink email={email} next={next} />
      <Button
        variant="outline"
        onClick={onBack}
        className="mt-4 h-12 w-full border-gray-200 bg-white text-base font-semibold text-primary"
      >
        Use another method
      </Button>
    </section>
  );
}
