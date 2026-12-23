import { sessionUserSchema, userSchema } from "@tixora/shared";
import { apiUrl } from "../api-url.ts";
import type { ServerSessionApi } from "../session-server.ts";
import { request, requestEmpty } from "./request.ts";

/* The browser goes to the API itself for Google, so it needs the API's public address. API_ORIGIN when the
   server reaches the API at another address than the browser does (production); else API_URL. */
function googleStart(next: string | undefined): string {
  const origin = process.env["API_ORIGIN"] || apiUrl();
  const query = next === undefined ? "" : `?${new URLSearchParams({ next }).toString()}`;
  return `${origin ?? ""}/api/v1/auth/google/start${query}`;
}

/* B6: sign-in on the real API. Sign-in and sign-out pass the API's session cookie on to the browser. */
export const httpSessionApi: ServerSessionApi = {
  signIn: (_method, next) => Promise.resolve({ redirect: googleStart(next) }),
  requestMagicLink: (email, next) => requestEmpty("/auth/email", { method: "POST", body: { email, next } }),
  signInDemo: async (role) => ({
    user: await request(userSchema, "/auth/demo", { method: "POST", body: { role }, relay: true }),
  }),
  signOut: () => requestEmpty("/auth/sign-out", { method: "POST", relay: true }),
  getSession: async (relay) => {
    const user = await request(sessionUserSchema, "/auth/session", { relay });
    return user === null ? null : { user };
  },
};
