import type { AuthSettings } from "../app.ts";

export const TEST_WEB_ORIGIN = "http://localhost:3004";
export const TEST_API_ORIGIN = "http://localhost:4000";

/* The local settings; `secure` stands in for production, where NODE_ENV=production. Demo sign-in is off by
   default, like DEMO_SIGN_IN. */
export const testAuth = (secure = false): AuthSettings => ({
  origins: [TEST_WEB_ORIGIN, TEST_API_ORIGIN],
  cookie: { secure },
  demoSignIn: false,
});
