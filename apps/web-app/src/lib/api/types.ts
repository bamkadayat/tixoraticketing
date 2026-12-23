import type {
  Attendee,
  CheckInResult,
  CheckInSummary,
  CreatedOrder,
  DraftStep,
  DraftStepData,
  Event,
  EventDraft,
  EventFilters,
  FailedJob,
  Hold,
  Order,
  OrderLine,
  Organizer,
  OrganizerStats,
  Page,
  PageQuery,
  PublishWhen,
  Quote,
  QueueStats,
  Role,
  TicketOrder,
  User,
  WebhookEvent,
} from "@tixora/shared";

export type Session = { user: User };
/* The email link has its own method, requestMagicLink (Q-035). */
export type SignInMethod = "google";
export type EventQuery = Partial<EventFilters> & Partial<PageQuery>;

/* The API contract the UI is built against (Q-001–Q-010). The real API replaces the mock in M4. */
export interface SessionApi {
  signIn(method: SignInMethod): Promise<Session>;
  /* `next` is a relative path the link leads to after sign-in (B6-AC4). */
  requestMagicLink(email: string, next?: string): Promise<void>;
  /* Signs in to the demo account for a role (Q-053). */
  signInDemo(role: Role): Promise<Session>;
  signOut(): Promise<void>;
  getSession(): Promise<Session | null>;
}

export interface EventsApi {
  listEvents(query: EventQuery): Promise<Page<Event>>;
  getEvent(idOrSlug: string): Promise<Event>;
  /* Public: the event page shows the organizer's name and Verified badge (Q-040). */
  getOrganizer(id: string): Promise<Organizer>;
  toggleSaved(eventId: string): Promise<{ saved: boolean }>;
}

export type { CreatedOrder };

/* Write calls take an idempotency key: the same key returns the first result (Q-003). */
export interface CheckoutApi {
  /* The live cart's subtotal, fee and total before a hold exists (Q-022, Q-041). Read only: no key. */
  quoteCart(eventId: string, dateId: string, lines: OrderLine[]): Promise<Quote>;
  createHold(eventId: string, dateId: string, lines: OrderLine[], idempotencyKey: string): Promise<Hold>;
  getHold(id: string): Promise<Hold>;
  releaseHold(id: string): Promise<void>;
  createOrder(holdId: string, attendee: Attendee, idempotencyKey: string): Promise<CreatedOrder>;
  getOrder(id: string): Promise<Order>;
}

export type { TicketOrder };
export type MyTicketsTab = "upcoming" | "past" | "saved";
/* Only Saved still comes from here: Upcoming and Past come from listMyOrders (B6). */
export type MyTickets = { tab: "saved"; events: Event[] };

export interface TicketsApi {
  listMyTickets(tab: "saved"): Promise<MyTickets>;
  /* The signed-in buyer's paid orders, newest first (B6 item 8). Server only: it forwards the session cookie. */
  listMyOrders(query?: Partial<PageQuery>): Promise<Page<TicketOrder>>;
}

/* The signed-in organizer's own data (F6, F8). */
export interface OrganizerApi {
  getOrganizerStats(): Promise<OrganizerStats>;
  listOrganizerEvents(): Promise<Event[]>;
  checkInTicket(eventId: string, code: string, idempotencyKey: string): Promise<CheckInResult>;
  getCheckInSummary(eventId: string): Promise<CheckInSummary>;
}

/* The event editor (F7, Q-033). A null draft id creates a new draft. */
export interface EditorApi {
  getEventDraft(id: string): Promise<EventDraft>;
  saveEventDraft<S extends DraftStep>(
    draftId: string | null,
    step: S,
    data: DraftStepData[S],
    idempotencyKey: string,
  ): Promise<EventDraft>;
  publishEvent(id: string, when: PublishWhen, idempotencyKey: string): Promise<Event>;
}

/* The owner's Operations page (F9). */
export interface OperationsApi {
  getQueueStats(): Promise<QueueStats>;
  listFailedJobs(): Promise<FailedJob[]>;
  retryFailedJob(id: string, idempotencyKey: string): Promise<void>;
  listWebhookEvents(): Promise<WebhookEvent[]>;
  listRecentOrders(): Promise<Order[]>;
}

/* The operations the real API serves in M4 when API_URL is set; the rest stay on the mock (Q-045). */
export type RemoteApi = Omit<EventsApi, "toggleSaved"> & CheckoutApi & Pick<TicketsApi, "listMyOrders">;

export type TicketingApi = SessionApi &
  EventsApi &
  CheckoutApi &
  TicketsApi &
  OrganizerApi &
  EditorApi &
  OperationsApi;
