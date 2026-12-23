import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { httpSessionApi } from "./session.ts";

const incoming = new Headers();
vi.mock("next/headers", () => ({
  cookies: () => Promise.resolve({ get: () => undefined }),
  headers: () => Promise.resolve(incoming),
}));

const fetchApi = vi.fn<typeof fetch>();
const sent = () => new Headers(fetchApi.mock.calls[0]?.[1]?.headers);

beforeEach(() => {
  vi.stubEnv("API_URL", "http://api.test");
  vi.stubGlobal("fetch", fetchApi);
  fetchApi.mockImplementation(() => Promise.resolve(Response.json(null)));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  fetchApi.mockReset();
  incoming.delete("x-forwarded-for");
});

async function forwardedAs(forwardedFor: string): Promise<Headers> {
  vi.stubEnv("PROXY_SHARED_SECRET", "shared-key");
  incoming.set("x-forwarded-for", forwardedFor);
  await httpSessionApi.getSession(false);
  return sent();
}

it("B6-T8 sends the proxy key and the visitor's IP when PROXY_SHARED_SECRET is set, neither when unset", async () => {
  incoming.set("x-forwarded-for", "203.0.113.7");
  vi.stubEnv("PROXY_SHARED_SECRET", "");
  await httpSessionApi.getSession(false);
  expect(sent().get("x-tixora-proxy-key")).toBeNull();
  expect(sent().get("x-tixora-client-ip")).toBeNull();

  fetchApi.mockClear();
  const headers = await forwardedAs("203.0.113.7");
  expect(headers.get("x-tixora-proxy-key")).toBe("shared-key");
  expect(headers.get("x-tixora-client-ip")).toBe("203.0.113.7");
});

it("B6-T8 forwards the entry Azure's front end added, not one the client wrote", async () => {
  const headers = await forwardedAs("198.51.100.1, 198.51.100.2,203.0.113.7");
  expect(headers.get("x-tixora-client-ip")).toBe("203.0.113.7");
});

it("B6-T8 drops the port from IPv4 and bracketed IPv6, and omits the IP when there is none", async () => {
  expect((await forwardedAs("198.51.100.1, 203.0.113.7:56789")).get("x-tixora-client-ip")).toBe(
    "203.0.113.7",
  );
  fetchApi.mockClear();
  expect((await forwardedAs("[2001:DB8::1]:56789")).get("x-tixora-client-ip")).toBe("2001:db8::1");
  fetchApi.mockClear();
  const none = await forwardedAs("");
  expect(none.get("x-tixora-client-ip")).toBeNull();
  expect(none.get("x-tixora-proxy-key")).toBe("shared-key");
});
