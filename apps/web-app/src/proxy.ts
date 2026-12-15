import { NextResponse, type NextRequest } from "next/server";
import { FORCED_ERROR_HEADER } from "@/lib/api/forced-error";

/* Development only: passes `?mockError=1` on to mock calls made on the server (F0-AC6, #88). */
export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(FORCED_ERROR_HEADER, "1");
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [{ source: "/:path*", has: [{ type: "query", key: "mockError", value: "1" }] }],
};
