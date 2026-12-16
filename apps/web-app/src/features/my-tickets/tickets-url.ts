import type { MyTicketsTab } from "@/lib/api";

export const tabs: readonly MyTicketsTab[] = ["upcoming", "past", "saved"];

/* `?tab=past` opens Past (F5-AC1). A missing or unknown value opens Upcoming. */
export function parseTab(value: string | string[] | undefined): MyTicketsTab {
  return tabs.find((tab) => tab === value) ?? "upcoming";
}
