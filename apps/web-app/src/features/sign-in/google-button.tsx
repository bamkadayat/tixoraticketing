"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { GoogleMark } from "@/features/sign-in/google-mark";
import { homeFor } from "@/features/sign-in/sign-in-url";

type GoogleButtonProps = {
  next: string | null;
  autoFocus: boolean;
};

/* F10-AC1: signIn("google") goes through @/lib/api. Styled like Google's
   standard button: white pill, light border, coloured G left of the label (#359). */
export function GoogleButton({ next, autoFocus }: GoogleButtonProps) {
  const router = useRouter();
  const sending = useRef(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function continueWithGoogle() {
    /* The ref blocks a second click that lands before React re-renders the disabled button. */
    if (sending.current) return;
    sending.current = true;
    setPending(true);
    setFailed(false);
    try {
      const session = await api.signIn("google");
      router.push(next ?? homeFor(session.user.role));
    } catch {
      setFailed(true);
      sending.current = false;
      setPending(false);
    }
  }

  return (
    <div>
      <Button
        variant="outline"
        autoFocus={autoFocus}
        disabled={pending}
        onClick={() => void continueWithGoogle()}
        className="h-12 w-full gap-3 rounded-full border-gray-200 bg-white text-base font-medium text-primary"
      >
        <GoogleMark />
        {pending ? "Signing in…" : "Sign in with Google"}
      </Button>
      {failed ? (
        <p role="alert" className="mt-2 text-sm text-danger">
          We couldn&apos;t sign you in with Google. Try again.
        </p>
      ) : null}
    </div>
  );
}
