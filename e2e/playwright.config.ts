import { defineConfig, devices } from "@playwright/test";
import { E2E_SERVER_URL, E2E_WEBAPP_URL, e2eDatabaseUrl } from "./utils/env";

function definedProcessEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined) env[key] = value;
  }
  return env;
}

const isCI = !!process.env["CI"];

export default defineConfig({
  testDir: "./tests",
  globalSetup: "./setup/global-setup.ts",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  ...(isCI ? { workers: 1 } : {}),
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: E2E_WEBAPP_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "setup", testDir: "./setup", testMatch: /auth\.setup\.ts/ },
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      dependencies: ["setup"],
    },
  ],
  webServer: [
    {
      command:
        "npx tsx --conditions=@my-app/source --env-file-if-exists=.env src/index.ts",
      cwd: "../apps/server",
      // readiness must not require the database: web servers start before
      // globalSetup creates it, and /health pings the database
      url: E2E_SERVER_URL,
      reuseExistingServer: !isCI,
      timeout: 60_000,
      env: {
        ...definedProcessEnv(),
        DATABASE_URL: e2eDatabaseUrl(),
        PORT: "3100",
        SERVER_URL: E2E_SERVER_URL,
        WEBAPP_URL: E2E_WEBAPP_URL,
      },
    },
    {
      command: "npm run dev -- --port 5273 --strictPort",
      cwd: "../apps/web",
      url: E2E_WEBAPP_URL,
      reuseExistingServer: !isCI,
      timeout: 60_000,
      env: {
        ...definedProcessEnv(),
        VITE_SERVER_URL: E2E_SERVER_URL,
      },
    },
  ],
});
