"use client";

import { useState } from "react";
import { CheckInbox } from "@/features/sign-in/check-inbox";
import { DemoButtons } from "@/features/sign-in/demo-buttons";
import { EmailForm } from "@/features/sign-in/email-form";
import { GoogleButton } from "@/features/sign-in/google-button";

type SignInOptionsProps = {
  /* Already checked by safeNext (F10-AC4). */
  next: string | null;
};

/* Google or an email link (Q-035), then the demo accounts (Q-053); after the link is sent, "Check your
   inbox" replaces them. */
export function SignInOptions({ next }: SignInOptionsProps) {
  const [sentTo, setSentTo] = useState<string | null>(null);
  /* Back from "Check your inbox", focus goes to the first option instead of being lost (WCAG 2.4.3). */
  const [returned, setReturned] = useState(false);

  if (sentTo !== null) {
    return (
      <CheckInbox
        email={sentTo}
        next={next}
        onBack={() => {
          setSentTo(null);
          setReturned(true);
        }}
      />
    );
  }
  return (
    <div className="mt-8 text-left">
      <GoogleButton next={next} autoFocus={returned} />
      <div className="my-6 flex items-center gap-4 text-muted" aria-hidden="true">
        <span className="h-px flex-1 bg-gray-200" />
        or
        <span className="h-px flex-1 bg-gray-200" />
      </div>
      <EmailForm next={next} onSent={setSentTo} />
      <DemoButtons next={next} />
    </div>
  );
}
