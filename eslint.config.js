import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

const rawSql =
  "Use Prisma Client or a tagged $queryRaw`…`; sort columns from a whitelist map (R-DB-1, R-DB-2).";

/* Feature folders from the briefs (docs/features). */
const features = [
  "home",
  "explore",
  "event-details",
  "checkout",
  "my-tickets",
  "organizer-dashboard",
  "event-editor",
  "check-in",
  "operations",
  "sign-in",
];
const mock = {
  regex: "(^@/lib/api/mock|/api/mock)(/|$)",
  message: "Use @/lib/api, never the mock or its fixtures.",
};
const noFeatures = [
  { regex: "(^@/|/)features(/|$)", message: "Shared code never imports a feature (R-OWN-3)." },
];
/** @param {string} name */
const otherFeatures = (name) => [
  {
    regex: `^@/features/(?!${name}(/|$))`,
    message: "Features never import other features; link by URL (R-OWN-3).",
  },
];
/** @param {string} name */
const leaveFolder = (name) => ({
  regex: "^\\.\\./",
  message: `Use @/features/${name}/… instead of ../, so imports stay inside the feature.`,
});

export default defineConfig(
  globalIgnores([
    "**/node_modules/",
    "**/dist/",
    "**/.next/",
    "**/coverage/",
    "**/next-env.d.ts",
    "packages/db/src/generated/",
    /* k6 scripts run in k6, not Node; there are no types for its modules (Q-047). */
    "load/",
  ]),
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: ["*.config.js", "apps/*/*.config.mjs"] },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      /* R-CODE-1, R-CODE-2, R-CODE-11 */
      "@typescript-eslint/no-explicit-any": "error",
      "max-lines": ["error", { max: 150, skipBlankLines: false, skipComments: false }],
      "max-depth": ["error", 3],
      /* Allows `const { remaining, ...date } = d` to drop a field. */
      "@typescript-eslint/no-unused-vars": ["error", { ignoreRestSiblings: true }],
      /* R-DB-1: values always go in as parameters; these three turn a string into SQL. */
      "no-restricted-properties": [
        "error",
        { property: "$queryRawUnsafe", message: rawSql },
        { property: "$executeRawUnsafe", message: rawSql },
        { object: "Prisma", property: "raw", message: rawSql },
      ],
    },
  },
  /* Import boundaries (R-OWN-3, R-OWN-5): no feature imports another, shared code never imports features,
     and only lib/api itself may touch the mock. Later blocks replace this rule for their files. */
  {
    files: ["apps/web-app/src/**"],
    ignores: ["apps/web-app/src/lib/api/**"],
    rules: { "no-restricted-imports": ["error", { patterns: [mock, ...noFeatures] }] },
  },
  { files: ["apps/web-app/src/app/**"], rules: { "no-restricted-imports": ["error", { patterns: [mock] }] } },
  ...features.map((name) => ({
    files: [`apps/web-app/src/features/${name}/**`],
    rules: {
      "no-restricted-imports": ["error", { patterns: [mock, ...otherFeatures(name), leaveFolder(name)] }],
    },
  })),
  {
    /* shadcn/ui files are kept whole so later shadcn updates apply cleanly (owner decision, #28). */
    files: ["apps/web-app/src/components/ui/**"],
    rules: { "max-lines": "off" },
  },
);
