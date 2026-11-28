import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";
import playwright from "eslint-plugin-playwright";

export default defineConfig([
  globalIgnores([
    "**/dist/",
    "**/coverage/",
    "**/src/generated/",
    "apps/web/public/",
    "e2e/test-results/",
    "e2e/playwright-report/",
  ]),

  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
    ],
    rules: {
      "no-console": ["warn", { allow: ["error", "warn"] }],
      // destructuring to omit a property is deliberate
      "@typescript-eslint/no-unused-vars": [
        "error",
        { ignoreRestSiblings: true },
      ],
    },
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },

  {
    files: [
      "apps/server/**/*.ts",
      "packages/shared/**/*.ts",
      "apps/web/scripts/**/*.ts",
      "apps/web/vite.config.ts",
      "e2e/**/*.ts",
    ],
    languageOptions: {
      globals: globals.node,
    },
  },

  {
    files: ["apps/web/{src,__tests__}/**/*.{ts,tsx}"],
    extends: [
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      reactX.configs["recommended-typescript"],
      reactDom.configs.recommended,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },

  {
    files: ["e2e/tests/**/*.spec.ts"],
    extends: [playwright.configs["flat/recommended"]],
  },
]);
