import { apiUrl } from "./api-url.ts";
import { sessionApi as mockSessionApi } from "./mock/session.ts";
import type { Session, SessionApi, SignInMethod } from "./types.ts";

/* The mock signs in at once; the real Google sign-in is a page on the API the browser goes to (B6 item 5). */
export type SignInStart = { session: Session } | { redirect: string };

/* SessionApi as the server runs it. relay: pass a refreshed session cookie on to the browser, which only a
   server action can do. */
export type ServerSessionApi = Omit<SessionApi, "signIn" | "getSession"> & {
  signIn(method: SignInMethod, next: string | undefined): Promise<SignInStart>;
  getSession(relay: boolean): Promise<Session | null>;
};

const mockApi: ServerSessionApi = {
  ...mockSessionApi,
  signIn: async (method) => ({ session: await mockSessionApi.signIn(method) }),
};

/* B6: the real API when API_URL is set, else the mock, as for events and checkout (B5). The HTTP client
   is loaded lazily, so it stays on the server. */
export async function serverSessionApi(): Promise<ServerSessionApi> {
  if (apiUrl() === undefined) return mockApi;
  return (await import("./http/session.ts")).httpSessionApi;
}
