import type { Metadata } from "next";
import { MyTicketsPage } from "@/features/my-tickets/my-tickets-page";
import { parseTab } from "@/features/my-tickets/tickets-url";

export const metadata: Metadata = { title: "My tickets – Tixora" };

export default async function Page({ searchParams }: PageProps<"/tickets">) {
  return <MyTicketsPage tab={parseTab((await searchParams).tab)} />;
}
