"use client";

import { useState } from "react";
import { Share } from "lucide-react";
import { toast } from "sonner";
import { iconButton } from "@/features/event-details/card-icon-button";

type ShareButtonProps = { slug: string; title: string };

/* Web Share where the browser has it, else copy the link and confirm with a toast (F3-AC4). Shares the
   slug address (Q-018), whatever address the page was opened with. A cancelled share is not an error.
   Clicks are ignored while pending; the button is not disabled, so it keeps keyboard focus. */
export function ShareButton({ slug, title }: ShareButtonProps) {
  const [pending, setPending] = useState(false);

  async function share() {
    if (pending) return;
    const url = `${window.location.origin}/events/${slug}`;
    setPending(true);
    try {
      if ("share" in navigator && navigator.canShare({ title, url })) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        toast.error("Could not share the link. Try again.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      aria-label={`Share ${title}`}
      aria-busy={pending}
      onClick={() => void share()}
      className={iconButton}
    >
      <Share className="size-5" aria-hidden="true" />
    </button>
  );
}
