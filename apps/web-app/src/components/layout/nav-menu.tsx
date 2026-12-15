"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type NavMenuProps = { children: React.ReactNode; className?: string };

/* Below 640 px the nav items slide open under a Menu button as the lower part of the nav card. It
   floats over the page, so the content below does not move; the parent nav squares its bottom
   corners while open (see `openNavCard` in nav-card.ts), so bar and panel read as one card; from 640 px they are always shown in the bar. The
   closed panel is `invisible`, so it leaves the tab order only after it has slid shut. Escape and a
   tap outside close it; Escape gives focus back to the button. The parent nav must be `relative`. */
export function NavMenu({ children, className }: NavMenuProps) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node) || panel.current?.contains(target) || button.current?.contains(target))
        return;
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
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
        ref={panel}
        onClickCapture={(event) => {
          if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
        }}
        className={cn(
          "absolute -inset-x-px top-full z-40 grid rounded-b-card border border-t-0 border-gray-200 bg-white px-4 transition-[grid-template-rows,opacity,visibility] duration-300 ease-out motion-reduce:transition-none",
          open ? "visible grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0",
          "sm:visible sm:static sm:z-auto sm:mt-0 sm:grid-rows-[1fr] sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:opacity-100",
          className,
        )}
      >
        <div className="min-h-0 overflow-hidden sm:overflow-visible">{children}</div>
      </div>
    </>
  );
}
