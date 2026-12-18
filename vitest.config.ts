import { defineConfig } from "vitest/config";

/* Two projects: logic tests run in Node; component tests (*.test.tsx) in the web app run in jsdom with
   React Testing Library (R-TEST-10). Vite resolves the `@/` paths from each tsconfig itself. */
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    /* Tests keep the mock API even when .env sets API_URL for local development (B5). */
    env: { API_URL: "" },
    projects: [
      {
        extends: true,
        test: {
          name: "node",
          include: ["apps/*/src/**/*.test.ts", "packages/*/src/**/*.test.ts"],
          environment: "node",
        },
      },
      {
        extends: true,
        test: {
          name: "dom",
          include: ["apps/web-app/src/**/*.test.tsx"],
          environment: "jsdom",
          setupFiles: ["apps/web-app/src/test/setup.ts"],
        },
      },
    ],
  },
});
