import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { httpApi } from "./client.ts";
import { httpSessionApi } from "./session.ts";

const browser = new Map<string, string>();
const incoming = new Headers();
const setCookie = vi.fn();
vi.mock("next/headers", () => ({
  headers: () => Promise.resolve(incoming),
  cookies: () =>
    Promise.resolve({
      get: (name: string) => (browser.has(name) ? { name, value: browser.get(name) } : undefined),
      set: setCookie,
    }),
}));

const fetchApi = vi.fn<typeof fetch>();
const sent = (call: number) => new Headers(fetchApi.mock.calls[call]?.[1]?.headers);

beforeEach(() => {
  vi.stubEnv("API_URL", "http://api.test");
  vi.stubEnv("WEB_ORIGIN", "https://web.test");
  vi.stubGlobal("fetch", fetchApi);
  browser.set("tixora_session", "token-from-the-browser");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  fetchApi.mockReset();
  setCookie.mockReset();
  browser.clear();
  incoming.delete("origin");
});

it("B6-W1 forwards the session cookie on every call and sends the web app's Origin on writes", async () => {
  fetchApi.mockResolvedValueOnce(Response.json(null));
  fetchApi.mockResolvedValueOnce(new Response(null, { status: 204 }));

  await httpSessionApi.getSession(false);
  await httpApi.releaseHold("hold-1");

  expect(sent(0).get("cookie")).toBe("tixora_session=token-from-the-browser");
  expect(sent(0).get("origin")).toBeNull();
  expect(fetchApi.mock.calls[1]?.[1]?.method).toBe("DELETE");
  expect(sent(1).get("cookie")).toBe("tixora_session=token-from-the-browser");
  expect(sent(1).get("origin")).toBe("https://web.test");
});

it("B6-W2 signing out clears the browser's cookie with the API's Domain and Path", async () => {
  const cleared =
    "tixora_session=; Domain=billett.bamtechs.com; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax";
  fetchApi.mockResolvedValueOnce(
    new Response(null, {
      status: 204,
      headers: [
        ["set-cookie", "other=1; Path=/"],
        ["set-cookie", cleared],
      ],
    }),
  );

  await httpSessionApi.signOut();

  expect(setCookie).toHaveBeenCalledTimes(1);
  expect(setCookie).toHaveBeenCalledWith({
    name: "tixora_session",
    value: "",
    domain: "billett.bamtechs.com",
    path: "/",
    expires: new Date(0),
    httpOnly: true,
    secure: true,
    sameSite: "lax",
  });
});

it("B6-W3 listMyOrders asks the API for the signed-in buyer's orders with the browser's session cookie", async () => {
  fetchApi.mockResolvedValueOnce(Response.json({ items: [], nextCursor: null }));

  const page = await httpApi.listMyOrders({ limit: 50, cursor: "c1" });

  expect(page).toEqual({ items: [], nextCursor: null });
  expect(fetchApi.mock.calls[0]?.[0]).toBe("http://api.test/api/v1/me/orders?limit=50&cursor=c1");
  expect(sent(0).get("cookie")).toBe("tixora_session=token-from-the-browser");
});

it("B6-W4 listMyOrders without a session fails with NOT_AUTHENTICATED", async () => {
  browser.clear();
  const body = { code: "NOT_AUTHENTICATED", message: "Sign in to continue" };
  fetchApi.mockResolvedValueOnce(Response.json(body, { status: 401 }));

  await expect(httpApi.listMyOrders()).rejects.toMatchObject({ name: "ApiRequestError", error: body });
  expect(sent(0).get("cookie")).toBeNull();
});

it("B6-W9 signing out names the browser's Origin when WEB_ORIGIN is not set (#361)", async () => {
  vi.stubEnv("WEB_ORIGIN", "");
  incoming.set("origin", "https://billett.bamtechs.com");
  fetchApi.mockResolvedValueOnce(new Response(null, { status: 204 }));

  await httpSessionApi.signOut();

  expect(sent(0).get("cookie")).toBe("tixora_session=token-from-the-browser");
  expect(sent(0).get("origin")).toBe("https://billett.bamtechs.com");
});
