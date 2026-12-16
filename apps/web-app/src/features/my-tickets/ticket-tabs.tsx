"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { MyTicketsTab } from "@/lib/api";
import { parseTab, tabs } from "@/features/my-tickets/tickets-url";

type Panel = { label: string; count: number; summary: string; content: React.ReactNode };
type TicketTabsProps = { initial: MyTicketsTab; panels: Record<MyTicketsTab, Panel> };

/* ARIA tabs with arrow keys, Home and End (F5-AC1). The tab goes into the URL with replaceState, so a
   reload or a shared link opens it, Back doesn't step through tabs, and nothing is fetched again. */
export function TicketTabs({ initial, panels }: TicketTabsProps) {
  const [tab, setTab] = useState(initial);

  function select(value: string) {
    const next = parseTab(value);
    setTab(next);
    const params = new URLSearchParams(window.location.search);
    params.set("tab", next);
    window.history.replaceState(null, "", `?${params.toString()}`);
  }

  return (
    <Tabs value={tab} onValueChange={select} className="mt-2 items-center gap-0">
      <p className="text-center text-lg text-muted">
        Showing <strong className="font-semibold text-blue-dark">{panels[tab].summary}</strong>
      </p>
      <TabsList
        aria-label="My tickets"
        className="mt-8 flex-wrap gap-1 bg-transparent p-0 group-data-horizontal/tabs:h-auto sm:gap-2"
      >
        {tabs.map((value) => (
          <TabsTrigger
            key={value}
            value={value}
            className="h-12 flex-none rounded-control px-3 text-sm sm:px-5 sm:text-base font-semibold text-primary hover:bg-gray-50 hover:text-primary data-active:bg-primary data-active:text-white"
          >
            {panels[value].label} ({panels[value].count})
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((value) => (
        <TabsContent
          key={value}
          value={value}
          className="mt-10 w-full rounded-card text-base focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-solid focus-visible:outline-blue-dark"
        >
          {panels[value].content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
