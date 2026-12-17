import { createDb } from "@tixora/db";
import { createApp } from "./app.ts";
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
const port = Number(process.env["PORT"] ?? 4000);
createApp(db, payments).listen(port, () => {
  console.log(`API listening on port ${String(port)}`);
});
