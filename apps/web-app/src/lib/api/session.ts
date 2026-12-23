import { ApiRequestError } from "./error.ts";
import {
  getSessionOnServer,
  requestMagicLinkOnServer,
  signInDemoOnServer,
  signInOnServer,
  signOutOnServer,
  type Settled,
} from "./session-actions.ts";
import { serverSessionApi } from "./session-server.ts";
import type { SessionApi } from "./types.ts";

function unwrap<T>(settled: Settled<T>): T {
  if (!settled.ok) throw new ApiRequestError(settled.error);
  return settled.value;
}

/* Where the sign-in page sends the user afterwards (`/sign-in?next=…`), handed to Google sign-in. */
const nextOnPage = (): string | null => new URLSearchParams(window.location.search).get("next");

/* B6: the browser's session calls go through server actions, which know API_URL and can set the session
   cookie; the mock or the real API is picked there. Pages that read the session on the server ask directly. */
export const sessionApi: SessionApi = {
  signIn: async (method) => {
    const start = unwrap(await signInOnServer(method, nextOnPage()));
    if ("session" in start) return start.session;
    window.location.assign(start.redirect);
    /* The browser is leaving for Google, so the caller keeps its pending state until it has gone. */
    return new Promise<never>(() => undefined);
  },
  requestMagicLink: async (email, next) => {
    unwrap(await requestMagicLinkOnServer(email, next));
  },
  signInDemo: async (role) => unwrap(await signInDemoOnServer(role)),
  signOut: async () => {
    unwrap(await signOutOnServer());
  },
  getSession: async () =>
    typeof window === "undefined"
      ? (await serverSessionApi()).getSession(false)
      : unwrap(await getSessionOnServer()),
};
