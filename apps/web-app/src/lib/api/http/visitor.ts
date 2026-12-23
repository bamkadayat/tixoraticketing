import { isIP } from "node:net";

/* Drops a port the front end may add: `203.0.113.7:56789`, `[2001:db8::1]:56789`. */
function withoutPort(entry: string): string {
  const bracketed = /^\[([^\]]+)\](?::\d+)?$/.exec(entry);
  if (bracketed) return bracketed[1] ?? "";
  return /^[\d.]+:\d+$/.test(entry) ? entry.slice(0, entry.lastIndexOf(":")) : entry;
}

/* The visitor's address, by the rules of the API's clientIp. tixora-web runs on Azure App Service, whose one
   front end appends the address it saw to X-Forwarded-For, so only the last entry is trusted; entries a
   client wrote come before it. */
function visitorIp(forwardedFor: string | null): string | undefined {
  const ip = withoutPort((forwardedFor?.split(",").at(-1) ?? "").trim().toLowerCase());
  return isIP(ip) === 0 ? undefined : ip;
}

/* B6 item 9 (#348): the API sees the web server's address on every server-side call, so the server names the
   visitor, with the shared key that proves the header comes from it. Without PROXY_SHARED_SECRET neither
   header is sent. The key is never logged. request.ts loads this file only on the server, which keeps it out
   of the browser bundle; next/headers is loaded when used, as client components also render through here. */
export async function forwardVisitor(out: Headers): Promise<void> {
  const secret = process.env["PROXY_SHARED_SECRET"];
  if (!secret) return;
  out.set("x-tixora-proxy-key", secret);
  const { headers } = await import("next/headers");
  const ip = visitorIp((await headers()).get("x-forwarded-for"));
  if (ip !== undefined) out.set("x-tixora-client-ip", ip);
}
