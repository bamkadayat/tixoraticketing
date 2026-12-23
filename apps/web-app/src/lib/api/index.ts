import { ticketsApi } from "./mock/checkout.ts";
import { eventsApi } from "./mock/events.ts";
import { operationsApi } from "./mock/operations.ts";
import { organizerApi } from "./mock/organizer.ts";
import { editorApi } from "./mock/publish.ts";
import { remoteApi } from "./remote.ts";
import { sessionApi } from "./session.ts";
import type { TicketingApi } from "./types.ts";

export { ApiRequestError } from "./error.ts";
export type {
  CreatedOrder,
  EventQuery,
  MyTickets,
  MyTicketsTab,
  Session,
  SignInMethod,
  TicketingApi,
  TicketOrder,
} from "./types.ts";

/* Features import only from "@/lib/api". Events and checkout (B5), sessions and listMyOrders (B6) use the real
   API when API_URL is set; saved events, listMyTickets, organizer and owner stay on the mock until their
   milestone (Q-045). */
export const api: TicketingApi = {
  ...sessionApi,
  ...eventsApi,
  ...ticketsApi,
  ...organizerApi,
  ...editorApi,
  ...operationsApi,
  ...remoteApi,
};
