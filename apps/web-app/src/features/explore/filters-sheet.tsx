"use client";

import { useEffect, useState } from "react";
import { ListFilter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { FiltersForm } from "@/features/explore/filters-form";
import { FiltersHeader } from "@/features/explore/filters-header";
import type { ExploreQuery } from "@/features/explore/explore-url";

type FiltersSheetProps = { filters: ExploreQuery };

/* Mobile: a Radix dialog (focus stays inside, Escape closes it, focus returns to the button). Changes
   are a draft until "Show results"; closing throws it away, as the form unmounts and restarts from the
   URL. Clear all, and the desktop width (where the sidebar takes over), close it too. */
export function FiltersSheet({ filters }: FiltersSheetProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const query = window.matchMedia("(min-width: 64rem)");
    const onChange = () => {
      if (query.matches) setOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => {
      query.removeEventListener("change", onChange);
    };
  }, [open]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          className="h-12 gap-2 rounded-card border-gray-400 px-3 text-base font-semibold text-primary sm:mr-auto sm:px-4 lg:hidden"
        >
          <ListFilter aria-hidden className="size-4 text-blue-dark" />
          Filters
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        aria-describedby={undefined}
        className="w-full overflow-y-auto bg-white p-6 pt-5 data-[side=left]:w-full data-[side=left]:sm:max-w-sm lg:hidden"
        onClickCapture={(event) => {
          if (event.target instanceof Element && event.target.closest("a")) setOpen(false);
        }}
      >
        <div className="pr-10">
          <FiltersHeader filters={filters} inSheet />
        </div>
        <FiltersForm
          filters={filters}
          apply="submit"
          onApplied={() => {
            setOpen(false);
          }}
        >
          <Button type="submit" className="h-11 w-full rounded-control text-base font-semibold">
            Show results
          </Button>
        </FiltersForm>
      </SheetContent>
    </Sheet>
  );
}
