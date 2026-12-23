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
    <Tabs value={tab} onValueChange={select} className="relative mt-2 gap-0">
      <p className="text-lg text-muted sm:text-xl">Showing {panels[tab].summary}</p>
      <div className="mt-8 border-b border-gray-200 pb-4">
        <TabsList
          aria-label="My tickets"
          className="flex-wrap justify-start gap-0 bg-transparent p-0 group-data-horizontal/tabs:h-auto sm:gap-4"
        >
          {tabs.map((value) => (
            <TabsTrigger
              key={value}
              value={value}
              className="h-12 flex-none rounded-control px-2.5 text-base font-semibold text-primary hover:bg-gray-50 hover:text-primary sm:px-6 sm:text-lg data-active:bg-primary data-active:text-white"
            >
              {panels[value].label} ({panels[value].count})
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {tabs.map((value) => (
        <TabsContent
          key={value}
          value={value}
          className="mt-8 w-full rounded-card text-base focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-solid focus-visible:outline-blue-dark"
        >
          {panels[value].content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
