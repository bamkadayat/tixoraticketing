import { checkoutApi, ticketsApi } from "./mock/checkout.ts";
import { eventsApi } from "./mock/events.ts";
import { operationsApi } from "./mock/operations.ts";
import { organizerApi } from "./mock/organizer.ts";
import { editorApi } from "./mock/publish.ts";
import { sessionApi } from "./mock/session.ts";
import type { TicketingApi } from "./types.ts";

export { ApiRequestError } from "./mock/respond.ts";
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

/* Features import only from "@/lib/api". The mock follows the API contract, so the real API can replace it. */
export const api: TicketingApi = {
  ...sessionApi,
  ...eventsApi,
  ...checkoutApi,
  ...ticketsApi,
  ...organizerApi,
  ...editorApi,
  ...operationsApi,
};
