"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type NavMenuProps = { children: React.ReactNode; className?: string };

/* Below 640 px the nav items sit in a panel that slides open under a Menu button; from 640 px they
   are always shown in the bar. The closed panel is `invisible`, so it leaves the tab order only
   after it has slid shut. Escape closes it and gives focus back to the button. */
export function NavMenu({ children, className }: NavMenuProps) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpen(!open);
        }}
        className="grid size-10 place-items-center rounded-control text-primary transition-colors hover:bg-gray-50 sm:hidden"
      >
        {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
        <span className="sr-only">Menu</span>
      </button>
      <div
        id={id}
        onClickCapture={(event) => {
          if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
        }}
        className={cn(
          "grid w-full basis-full transition-[grid-template-rows,opacity,visibility] duration-300 ease-out motion-reduce:transition-none",
          open ? "visible grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0",
          "sm:visible sm:w-auto sm:basis-auto sm:grid-rows-[1fr] sm:opacity-100",
          className,
        )}
      >
        <div className="min-h-0 overflow-hidden sm:overflow-visible">{children}</div>
      </div>
    </>
  );
}
