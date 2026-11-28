import { defineConfig } from "vitest/config";

export default defineConfig({
  ssr: {
    resolve: {
      conditions: ["@my-app/source"],
    },
  },
  test: {
    coverage: {
      include: ["src/**/*.ts"],
      exclude: ["src/generated/**"],
    },
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["__tests__/unit/**/*.test.ts"],
          setupFiles: ["./__tests__/setup/mocks.setup.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["__tests__/integration/**/*.test.ts"],
          globalSetup: "./__tests__/setup/globalSetup.ts",
          setupFiles: [
            "./__tests__/setup/mocks.setup.ts",
            "./__tests__/setup/db.setup.ts",
          ],
        },
      },
    ],
  },
});
