"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useResendDelay } from "@/features/sign-in/use-resend-delay";

type ResendLinkProps = {
  email: string;
  next: string | null;
};

type Result = "sent" | "failed" | null;

/* The button appears after 30 seconds; the note says so instead of counting down every second (R-A11Y-6).
   After a new link is sent the note replaces the button and takes its focus, so focus isn't lost. */
export function ResendLink({ email, next }: ResendLinkProps) {
  const { ready, restart } = useResendDelay();
  const sending = useRef(false);
  const justSent = useRef(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result>(null);

  async function resend() {
    if (sending.current) return;
    sending.current = true;
    setPending(true);
    try {
      await api.requestMagicLink(email, next ?? undefined);
      justSent.current = true;
      setResult("sent");
      restart();
    } catch {
      setResult("failed");
    } finally {
      sending.current = false;
      setPending(false);
    }
  }

  return (
    <div className="mt-6 text-sm text-muted">
      {ready ? (
        <Button
          variant="link"
          disabled={pending}
          onClick={() => void resend()}
          className="h-auto p-0 text-base font-semibold"
        >
          {pending ? "Sending…" : "Send a new link"}
        </Button>
      ) : (
        <p
          tabIndex={-1}
          className="rounded-control outline-offset-4"
          ref={(node) => {
            if (node === null || !justSent.current) return;
            justSent.current = false;
            node.focus();
          }}
        >
          Didn&apos;t get it? You can ask for a new link after 30 seconds.
        </p>
      )}
      <p role="status" className="mt-2 min-h-5">
        {result === "sent" ? "We sent a new link." : null}
      </p>
      {result === "failed" ? (
        <p role="alert" className="text-danger">
          We couldn&apos;t send a new link. Try again.
        </p>
      ) : null}
    </div>
  );
}
