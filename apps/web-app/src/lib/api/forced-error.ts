/* Request header that `src/proxy.ts` sets on `?mockError=1` requests, so mock calls made on the server
   fail too (F0-AC6). Kept apart from the mock so the proxy doesn't load it. */
export const FORCED_ERROR_HEADER = "x-tixora-mock-error";
