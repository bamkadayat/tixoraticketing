"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { iconButton } from "@/features/event-details/card-icon-button";

type SaveButtonProps = { eventId: string; title: string };

/* A local copy of home's save heart for the white price card, until a shared one exists (requested in
   the PR). Starts unsaved on every load: no API returns the saved state before sign-in (M5). The
   pressed state comes from the API's answer; clicks are ignored while a call is pending. */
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
        className={iconButton}
      >
        {/* The outline is primary (an action outline is under 3:1 on white); saved fills it with action. */}
        <Heart className={cn("size-5", saved && "fill-action")} aria-hidden="true" />
      </button>
      <span role="status" className="sr-only">
        {failure}
      </span>
    </>
  );
}
