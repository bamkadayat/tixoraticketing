import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores([
    "**/node_modules/",
    "**/dist/",
    "**/.next/",
    "**/coverage/",
    "**/next-env.d.ts",
    "packages/db/src/generated/",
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
    },
  },
  {
    /* shadcn/ui files are kept whole so later shadcn updates apply cleanly (owner decision, #28). */
    files: ["apps/web-app/src/components/ui/**"],
    rules: { "max-lines": "off" },
  },
);
