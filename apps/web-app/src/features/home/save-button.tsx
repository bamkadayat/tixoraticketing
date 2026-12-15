"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

type SaveButtonProps = { eventId: string; title: string };

/* The heart on a ticket card (F1-AC4). The pressed state comes from the API's answer, not a guess, and
   clicks are ignored while a call is pending. A failure is announced politely. */
export function SaveButton({ eventId, title }: SaveButtonProps) {
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState("");

  async function toggle() {
    if (pending) return;
    setPending(true);
    setFailure("");
    try {
      setSaved((await api.toggleSaved(eventId)).saved);
    } catch {
      setFailure(`Could not save ${title}. Try again.`);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label={`Save ${title}`}
        aria-pressed={saved}
        aria-busy={pending}
        onClick={() => void toggle()}
        className={cn(
          "inline-flex size-10 items-center justify-center rounded-full border border-white outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-white aria-busy:cursor-progress",
          saved ? "bg-white text-primary" : "bg-primary text-white",
        )}
      >
        <Heart className={cn("size-5", saved && "fill-action")} aria-hidden="true" />
      </button>
      <span role="status" className="sr-only">
        {failure}
      </span>
    </>
  );
}
