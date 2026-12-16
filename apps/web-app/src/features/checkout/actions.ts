"use server";

import { api } from "@/lib/api";

/* Checkout writes run on the server, so the mock keeps holds in the server process and a refreshed
   page can read them back (F4-AC1). The real API checks who owns the hold (M4). */
export async function releaseHold(id: string): Promise<void> {
  await api.releaseHold(id);
}
