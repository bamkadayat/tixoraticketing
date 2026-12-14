import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["apps/*/src/**/*.test.ts", "packages/*/src/**/*.test.ts"],
    /* No tests exist until the first code lands; remove this line with the first test. */
    passWithNoTests: true,
  },
});
