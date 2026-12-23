"use client";

import type { Role } from "@tixora/shared";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { api, ApiRequestError } from "@/lib/api";
import { homeFor } from "@/features/sign-in/sign-in-url";

type DemoButtonsProps = {
  /* Already checked by safeNext (F10-AC4). */
  next: string | null;
};

type Problem = "off" | "failed" | null;

const roles: readonly Role[] = ["attendee", "organizer", "owner"];

/* Q-053: fixed demo accounts with demo data only. The API answers NOT_FOUND when DEMO_SIGN_IN is off;
   the buttons then give way to a note, which takes focus so it isn't lost with the button. */
export function DemoButtons({ next }: DemoButtonsProps) {
  const router = useRouter();
  const sending = useRef(false);
  const [pending, setPending] = useState<Role | null>(null);
  const [problem, setProblem] = useState<Problem>(null);

  async function tryAs(role: Role) {
    if (sending.current) return;
    sending.current = true;
    setPending(role);
    setProblem(null);
    try {
      const session = await api.signInDemo(role);
      router.push(next ?? homeFor(session.user.role));
    } catch (err) {
      setProblem(err instanceof ApiRequestError && err.error.code === "NOT_FOUND" ? "off" : "failed");
      sending.current = false;
      setPending(null);
    }
  }

  return (
    <section aria-labelledby="demo-heading" className="mt-10 border-t border-gray-200 pt-8">
      <h2 id="demo-heading" className="font-heading text-xl font-bold text-primary">
        Demo accounts
      </h2>
      {problem === "off" ? (
        <p
          ref={(node) => node?.focus()}
          tabIndex={-1}
          className="mt-2 rounded-control text-muted outline-offset-4"
        >
          Demo accounts aren&apos;t available here. Sign in with Google or email instead.
        </p>
      ) : (
        <>
          <p className="mt-2 text-muted">Look around with sample data. Nothing you do is real.</p>
          <div className="mt-4 flex flex-col gap-3">
            {roles.map((role) => (
              <Button
                key={role}
                variant="outline"
                disabled={pending !== null}
                onClick={() => void tryAs(role)}
                className="h-12 w-full border-gray-200 bg-white text-base font-semibold text-primary"
              >
                {pending === role ? "Signing in…" : `Try as ${role}`}
              </Button>
            ))}
          </div>
          {problem === "failed" ? (
            <p role="alert" className="mt-2 text-sm text-danger">
              We couldn&apos;t open the demo account. Try again.
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}
