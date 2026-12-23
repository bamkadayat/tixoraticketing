import { apiUrl } from "./api-url.ts";
import { checkoutApi, ticketsApi } from "./mock/checkout.ts";
import { eventsApi } from "./mock/events.ts";
import type { RemoteApi } from "./types.ts";

const mockApi: RemoteApi = {
  ...eventsApi,
  ...checkoutApi,
  listMyOrders: (query) => ticketsApi.listMyOrders(query),
};

/* B5, B6: with API_URL set, the server uses the real API; without it (and in tests) the mock, as before.
   Loaded lazily, so the HTTP client stays on the server. */
export async function serverApi(): Promise<RemoteApi> {
  if (typeof window !== "undefined" || apiUrl() === undefined) return mockApi;
  return (await import("./http/client.ts")).httpApi;
}
