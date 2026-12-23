/* The real API's base URL. Read on every call, because it is set when the app starts, not at build time.
   Kept apart from the HTTP client, which reads cookies and must stay on the server. */
export const apiUrl = (): string | undefined => process.env["API_URL"] || undefined;
