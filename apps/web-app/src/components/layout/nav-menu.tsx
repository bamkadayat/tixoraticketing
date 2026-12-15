"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type NavMenuProps = { children: React.ReactNode; className?: string };

const wide = "(min-width: 40rem)";

/* Menu and Close look the same: icon plus a visible word. */
const toggle =
  "flex h-11 items-center gap-2 rounded-control px-3 text-base font-semibold text-primary transition-colors hover:bg-gray-50";

/* From 640 px the nav items sit in the bar. Below it a Menu button opens them in a full-width sheet
   that slides in from the right. The sheet is a dialog (Radix): focus stays inside, the page behind
   does not scroll, Escape and the Close button shut it and focus returns to Menu. Choosing a link closes it. */
export function NavMenu({ children, className }: NavMenuProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const query = window.matchMedia(wide);
    const onChange = () => {
      if (query.matches) setOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => {
      query.removeEventListener("change", onChange);
    };
  }, [open]);

  return (
    <>
      <div className={cn("hidden sm:block", className)}>{children}</div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger className={cn(toggle, "sm:hidden")}>
          <Menu className="size-6" aria-hidden="true" />
          Menu
        </SheetTrigger>
        <SheetContent
          side="right"
          showCloseButton={false}
          aria-describedby={undefined}
          className="w-full border-0 px-3 pt-4 duration-300 data-[side=right]:w-full data-[side=right]:border-0 data-[side=right]:data-open:slide-in-from-right data-[side=right]:data-closed:slide-out-to-right motion-reduce:data-open:animate-none motion-reduce:data-closed:animate-none sm:hidden"
          onClickCapture={(event) => {
            if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
          }}
        >
          <div className="flex items-center justify-between">
            <SheetTitle className="px-3 font-heading text-lg font-bold">Menu</SheetTitle>
            <SheetClose className={toggle}>
              <X className="size-6" aria-hidden="true" />
              Close
            </SheetClose>
          </div>
          {children}
        </SheetContent>
      </Sheet>
    </>
  );
}
