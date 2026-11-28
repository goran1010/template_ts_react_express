import { beforeEach, afterEach, describe, test, expect, vi } from "vitest";

const originalEnv = { ...process.env };

function setRequiredEnv() {
  process.env["PORT"] = "3000";
  process.env["WEBAPP_URL"] = "http://localhost:5173";
  process.env["DATABASE_URL"] = "postgres://localhost:5432/app";
  process.env["SERVER_URL"] = "http://localhost:3000";
  process.env["BETTER_AUTH_SECRET"] = "better-auth-secret";
  process.env["RESEND_API_KEY"] = "resend-key";
  process.env["GITHUB_CLIENT_ID"] = "github-client-id";
  process.env["GITHUB_CLIENT_SECRET"] = "github-client-secret";
  process.env["GOOGLE_CLIENT_ID"] = "google-client-id";
  process.env["GOOGLE_CLIENT_SECRET"] = "google-client-secret";
}

beforeEach(() => {
  vi.resetModules();
  process.env = { ...originalEnv };
  setRequiredEnv();
});

afterEach(() => {
  process.env = { ...originalEnv };
  vi.resetModules();
});

describe("env config", () => {
  test("loads environment variables and parses PORT as a number", async () => {
    const { env } = await import("../../../src/config/env.js");

    expect(env.DATABASE_URL).toBe("postgres://localhost:5432/app");
    expect(env.PORT).toBe(3000);
    expect(env.NODE_ENV).toBe("test");
  });

  test("strips trailing slashes from WEBAPP_URL and SERVER_URL", async () => {
    process.env["WEBAPP_URL"] = "http://localhost:5173/";
    process.env["SERVER_URL"] = "http://localhost:3000//";

    const { env } = await import("../../../src/config/env.js");

    expect(env.WEBAPP_URL).toBe("http://localhost:5173");
    expect(env.SERVER_URL).toBe("http://localhost:3000");
  });

  test("throws if a required variable is missing", async () => {
    delete process.env["DATABASE_URL"];
    vi.resetModules();

    await expect(import("../../../src/config/env.js")).rejects.toThrow(
      "Missing environment variable: DATABASE_URL",
    );
  });

  test("throws if PORT is not a number", async () => {
    process.env["PORT"] = "not-a-number";
    vi.resetModules();

    await expect(import("../../../src/config/env.js")).rejects.toThrow(
      "Environment variable PORT must be a number",
    );
  });

  test("throws if TEST_DATABASE_URL is missing in test environment", async () => {
    process.env["NODE_ENV"] = "test";
    delete process.env["TEST_DATABASE_URL"];
    vi.resetModules();

    await expect(import("../../../src/config/env.js")).rejects.toThrow(
      "Missing environment variable for test environment: TEST_DATABASE_URL",
    );
  });

  test("throws if NODE_ENV is invalid", async () => {
    process.env["NODE_ENV"] = "staging";
    vi.resetModules();

    await expect(import("../../../src/config/env.js")).rejects.toThrow(
      "NODE_ENV must be one of: development, test, production",
    );
  });

  test("trusts no proxy when TRUST_PROXY is unset or empty", async () => {
    delete process.env["TRUST_PROXY"];
    const { env: unset } = await import("../../../src/config/env.js");
    expect(unset.TRUST_PROXY).toBe(false);

    vi.resetModules();
    process.env["TRUST_PROXY"] = "";
    const { env: empty } = await import("../../../src/config/env.js");
    expect(empty.TRUST_PROXY).toBe(false);
  });

  test("reads TRUST_PROXY as a hop count when it is a number", async () => {
    process.env["TRUST_PROXY"] = "2";

    const { env } = await import("../../../src/config/env.js");
    expect(env.TRUST_PROXY).toBe(2);
  });

  test("passes a TRUST_PROXY address list through to Express", async () => {
    process.env["TRUST_PROXY"] = "loopback, 10.0.0.0/8";

    const { env } = await import("../../../src/config/env.js");
    expect(env.TRUST_PROXY).toBe("loopback, 10.0.0.0/8");
  });

  test("defaults OAUTH_CALLBACK_BASE_URL to SERVER_URL", async () => {
    delete process.env["OAUTH_CALLBACK_BASE_URL"];

    const { env } = await import("../../../src/config/env.js");
    expect(env.OAUTH_CALLBACK_BASE_URL).toBe("http://localhost:3000");
  });

  test("uses OAUTH_CALLBACK_BASE_URL when set, without a trailing slash", async () => {
    process.env["OAUTH_CALLBACK_BASE_URL"] = "https://example.com/server/";

    const { env } = await import("../../../src/config/env.js");
    expect(env.OAUTH_CALLBACK_BASE_URL).toBe("https://example.com/server");
  });

  test("defaults RESEND_FROM_EMAIL to onboarding@resend.dev", async () => {
    delete process.env["RESEND_FROM_EMAIL"];
    vi.resetModules();

    const { env } = await import("../../../src/config/env.js");
    expect(env.RESEND_FROM_EMAIL).toBe("onboarding@resend.dev");
  });

  test("defaults RESEND_FROM_EMAIL when compose passes an empty value", async () => {
    process.env["RESEND_FROM_EMAIL"] = "";

    const { env } = await import("../../../src/config/env.js");
    expect(env.RESEND_FROM_EMAIL).toBe("onboarding@resend.dev");
  });

  test("uses RESEND_FROM_EMAIL when set", async () => {
    process.env["RESEND_FROM_EMAIL"] = "noreply@example.com";

    const { env } = await import("../../../src/config/env.js");
    expect(env.RESEND_FROM_EMAIL).toBe("noreply@example.com");
  });

  test("uses SENTRY_DSN when set", async () => {
    process.env["SENTRY_DSN"] = "https://key@o1.ingest.de.sentry.io/2";

    const { env } = await import("../../../src/config/env.js");
    expect(env.SENTRY_DSN).toBe("https://key@o1.ingest.de.sentry.io/2");
  });

  test("leaves SENTRY_DSN undefined when compose passes an empty value", async () => {
    process.env["SENTRY_DSN"] = "";

    const { env } = await import("../../../src/config/env.js");
    expect(env.SENTRY_DSN).toBeUndefined();
  });

  test("requires RESEND_API_KEY in production only", async () => {
    process.env["NODE_ENV"] = "production";
    delete process.env["RESEND_API_KEY"];
    vi.resetModules();

    await expect(import("../../../src/config/env.js")).rejects.toThrow(
      "Missing environment variable: RESEND_API_KEY",
    );
  });
});
