import { defineConfig, devices } from "@playwright/test";

/* B5 (R-TEST-10): journeys 1 and 2 in Chromium against the built web app (`pnpm build` first). Journey 2
   runs on the local stack: the web app with API_URL set, the API and Postgres (`pnpm db:migrate`,
   `pnpm db:seed`). Journey 1 pays, and paying on the stack needs Stripe test keys, which CI does not have,
   so it runs on a second web app on the mock API, which confirms the order the way the webhook does (Q-001). */
const CI = process.env["CI"] !== undefined;
const API = "http://localhost:4010";
const STACK = "http://localhost:3007";
const MOCK = "http://localhost:3006";

/* Own ports and never a running server, so `pnpm dev` (3004, 4000) can't stand in for the built apps. */
export default defineConfig({
  testDir: "e2e",
  forbidOnly: CI,
  retries: 0,
  workers: 1,
  reporter: CI ? [["github"], ["list"]] : "list",
  use: { ...devices["Desktop Chrome"], trace: "retain-on-failure" },
  projects: [
    { name: "mock", testMatch: "journey-1-*.spec.ts", use: { baseURL: MOCK } },
    { name: "stack", testMatch: "journey-2-*.spec.ts", use: { baseURL: STACK } },
  ],
  webServer: [
    {
      name: "api",
      command: "pnpm --filter @tixora/api-server start",
      url: `${API}/api/v1/health`,
      /* Journey 2 never pays, so the API gets test-mode placeholders instead of real Stripe keys (Q-048). */
      env: {
        PORT: "4010",
        WEB_ORIGIN: STACK,
        STRIPE_SECRET_KEY: "sk_test_e2e_placeholder",
        STRIPE_WEBHOOK_SECRET: "whsec_e2e_placeholder",
      },
    },
    {
      name: "web",
      command: "pnpm --filter @tixora/web-app exec next start --port 3007",
      url: STACK,
      env: { API_URL: API },
    },
    {
      name: "web-mock",
      command: "pnpm --filter @tixora/web-app exec next start --port 3006",
      url: MOCK,
      env: { API_URL: "" },
    },
  ],
});
