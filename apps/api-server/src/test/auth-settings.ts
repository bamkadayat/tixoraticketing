import type { AuthSettings } from "../app.ts";
import { logSender } from "../modules/auth/mailgun.ts";

export const TEST_WEB_ORIGIN = "http://localhost:3004";
export const TEST_API_ORIGIN = "http://localhost:4000";

/* The local settings; `secure` stands in for production, where NODE_ENV=production. Demo sign-in is off by
   default, like DEMO_SIGN_IN; Google and the proxy secret are not set up. */
export const testAuth = (secure = false): AuthSettings => ({
  origins: [TEST_WEB_ORIGIN, TEST_API_ORIGIN],
  cookie: { secure },
  webOrigin: TEST_WEB_ORIGIN,
  apiOrigin: TEST_API_ORIGIN,
  ownerEmails: [],
  sendLink: logSender,
  demoSignIn: false,
  google: null,
  proxySecret: null,
});
