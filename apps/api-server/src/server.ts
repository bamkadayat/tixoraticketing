import { createDb } from "@tixora/db";
import { createApp } from "./app.ts";
import { logSender, mailgunSender } from "./modules/auth/mailgun.ts";
import { createStripe } from "./modules/payments/stripe.ts";

/* Settings the API can't run without; it refuses to start instead of failing at the first order (B3). */
function setting(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set. Copy .env.example to .env.`);
  return value;
}

const db = createDb(setting("DATABASE_URL"));
const payments = {
  stripe: createStripe(setting("STRIPE_SECRET_KEY")),
  webOrigin: setting("WEB_ORIGIN"),
  webhookSecret: setting("STRIPE_WEBHOOK_SECRET"),
};
/* B6: the API's own address goes into sign-in links. Required in production (the Dockerfile sets
   NODE_ENV=production); locally it is this server. COOKIE_DOMAIN is optional. */
const production = process.env["NODE_ENV"] === "production";
const port = Number(process.env["PORT"] ?? 4000);
const apiOrigin = production
  ? setting("API_ORIGIN")
  : (process.env["API_ORIGIN"] ?? `http://localhost:${String(port)}`);
const cookieDomain = process.env["COOKIE_DOMAIN"];
const ownerEmails = (process.env["OWNER_EMAILS"] ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter((e) => e !== "");

/* Without MAILGUN_API_KEY the link is logged instead; production must send real email. */
function linkSender() {
  if (!process.env["MAILGUN_API_KEY"] && !production) return logSender;
  const region = process.env["MAILGUN_REGION"] ?? "eu";
  if (region !== "eu" && region !== "us") throw new Error("MAILGUN_REGION must be eu or us.");
  const domain = setting("MAILGUN_DOMAIN");
  return mailgunSender({ apiKey: setting("MAILGUN_API_KEY"), domain, region, from: setting("MAIL_FROM") });
}

/* Without these, Google sign-in answers "unavailable" instead of stopping the API (CI and e2e have no
   secrets). The state cookie is signed with COOKIE_SECRET. */
function googleSettings() {
  const clientId = process.env["GOOGLE_CLIENT_ID"];
  const clientSecret = process.env["GOOGLE_CLIENT_SECRET"];
  const stateSecret = process.env["COOKIE_SECRET"];
  if (!clientId || !clientSecret || !stateSecret) return null;
  const issuer = new URL("https://accounts.google.com");
  const redirectUri = `${new URL(apiOrigin).origin}/api/v1/auth/google/callback`;
  return { issuer, clientId, clientSecret, redirectUri, stateSecret };
}

const auth = {
  origins: [payments.webOrigin, apiOrigin].map((o) => new URL(o).origin),
  cookie: {
    secure: production,
    ...(cookieDomain ? { domain: cookieDomain } : {}),
  },
  webOrigin: new URL(payments.webOrigin).origin,
  apiOrigin: new URL(apiOrigin).origin,
  ownerEmails,
  sendLink: linkSender(),
  /* Q-053: the demo buttons' sign-in, off unless set. */
  demoSignIn: process.env["DEMO_SIGN_IN"] === "true",
  google: googleSettings(),
  /* #347: shared with tixora-web, which forwards the visitor's IP with it; optional. */
  proxySecret: process.env["PROXY_SHARED_SECRET"] || null,
};
createApp(db, payments, auth).listen(port, () => {
  console.log(`API listening on port ${String(port)}`);
});
