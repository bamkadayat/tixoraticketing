import type { Event, EventFilters, Page, PageQuery, User } from "@tixora/shared";

export type Session = { user: User };
export type SignInMethod = "bankid" | "google";
export type EventQuery = Partial<EventFilters> & Partial<PageQuery>;

/* The API contract the UI is built against (Q-001–Q-010). The real API replaces the mock in M4. */
export interface SessionApi {
  signIn(method: SignInMethod): Promise<Session>;
  requestMagicLink(email: string): Promise<void>;
  signOut(): Promise<void>;
  getSession(): Promise<Session | null>;
}

export interface EventsApi {
  listEvents(query: EventQuery): Promise<Page<Event>>;
  getEvent(idOrSlug: string): Promise<Event>;
  toggleSaved(eventId: string): Promise<{ saved: boolean }>;
}

export type TicketingApi = SessionApi & EventsApi;
