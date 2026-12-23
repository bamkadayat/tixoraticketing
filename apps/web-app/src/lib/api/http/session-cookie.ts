/* B6 item 3: the API's session cookie. The browser holds it; the web app's server only passes it on. */
export const SESSION_COOKIE = "tixora_session";

type SameSite = "lax" | "strict" | "none";
const sameSites: Record<string, SameSite> = { lax: "lax", strict: "strict", none: "none" };

type RelayedCookie = {
  name: string;
  value: string;
  path?: string;
  domain?: string;
  expires?: Date;
  maxAge?: number;
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: SameSite;
};

function decoded(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/* One Set-Cookie header, with the attributes the API sends (Path, Domain, Expires, Max-Age, HttpOnly,
   Secure, SameSite). The value is URL-decoded, because cookies().set encodes it again. */
function parseSetCookie(header: string): RelayedCookie | null {
  const [pair = "", ...attributes] = header.split(";");
  const at = pair.indexOf("=");
  if (at < 1) return null;
  const cookie: RelayedCookie = { name: pair.slice(0, at).trim(), value: decoded(pair.slice(at + 1).trim()) };
  for (const attribute of attributes) {
    const eq = attribute.indexOf("=");
    const key = (eq === -1 ? attribute : attribute.slice(0, eq)).trim().toLowerCase();
    const value = eq === -1 ? "" : attribute.slice(eq + 1).trim();
    if (key === "path") cookie.path = value;
    else if (key === "domain") cookie.domain = value;
    else if (key === "expires") cookie.expires = new Date(value);
    else if (key === "max-age") cookie.maxAge = Number(value);
    else if (key === "httponly") cookie.httpOnly = true;
    else if (key === "secure") cookie.secure = true;
    else if (key === "samesite") {
      const sameSite = sameSites[value.toLowerCase()];
      if (sameSite !== undefined) cookie.sameSite = sameSite;
    }
  }
  return cookie;
}

/* next/headers is loaded when used, because the browser bundle also reaches this file (through
   `@/lib/api`), though it never runs it. */
async function cookieStore() {
  const { cookies } = await import("next/headers");
  return cookies();
}

/* Q-053: the session cookie of the request being served, for the server's own API calls. */
export async function sessionCookie(): Promise<string | undefined> {
  return (await cookieStore()).get(SESSION_COOKIE)?.value;
}

/* The Origin header of the request being served; a browser sends one with every server action. */
export async function browserOrigin(): Promise<string | undefined> {
  const { headers } = await import("next/headers");
  return (await headers()).get("origin") ?? undefined;
}

/* Passes the API's session cookie on to the browser with the same attributes, so signing out clears the
   cookie with the Domain and Path it was set with. Only in a server action or route handler: Next.js can't
   set cookies while a page renders. */
export async function relaySessionCookie(res: Response): Promise<void> {
  const store = await cookieStore();
  for (const header of res.headers.getSetCookie()) {
    const cookie = parseSetCookie(header);
    if (cookie?.name === SESSION_COOKIE) store.set(cookie);
  }
}
