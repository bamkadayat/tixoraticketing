"use client";

import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildIcs } from "@/features/my-tickets/ics";

type CalendarButtonProps = {
  orderId: string;
  title: string;
  slug: string;
  location: string;
  details: string;
  startsAt: string;
  endsAt: string;
};

/* Downloads the order's evening as an .ics made in the browser (F5-AC2). The UID is per order, so
   adding it twice updates the entry instead of duplicating it. */
export function CalendarButton({ orderId, slug, details, ...event }: CalendarButtonProps) {
  const download = () => {
    const url = `${window.location.origin}/events/${slug}`;
    const ics = buildIcs({
      ...event,
      uid: `${orderId}@${window.location.host}`,
      description: `${details}\n${url}`,
      url,
      now: new Date(),
    });
    const file = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = file;
    link.download = `tixora-${orderId}.ics`;
    link.click();
    /* After the click has started the download. */
    setTimeout(() => {
      URL.revokeObjectURL(file);
    }, 0);
  };

  return (
    <Button
      onClick={download}
      className="h-12 gap-2 rounded-control px-3 text-base sm:gap-2.5 sm:px-5 font-semibold"
    >
      <Calendar className="size-5" aria-hidden="true" />
      Add to calendar<span className="sr-only">: {event.title}</span>
    </Button>
  );
}
