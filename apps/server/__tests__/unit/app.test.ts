import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import request from "supertest";
import type { Request, Response, NextFunction } from "express";

beforeEach(() => {
  vi.resetModules();
});

afterEach(() => {
  delete process.env["TRUST_PROXY"];
});

async function loggedIpFor(forwardedFor: string) {
  const { app } = await import("../../src/app.js");
  const { logger } = await import("../../src/utils/logger.js");

  await request(app).get("/unknown-route").set("X-Forwarded-For", forwardedFor);

  let ip: unknown;
  await vi.waitFor(() => {
    const call = vi
      .mocked(logger.info)
      .mock.calls.find(([, message]) => message === "Request completed");
    expect(call).toBeDefined();
    ip = (call?.[0] as { ip?: unknown }).ip;
  });
  return ip;
}

describe("app", () => {
  test("app responds with status 500 if an unexpected error occurs", async () => {
    vi.doMock("../../src/utils/rateLimiter.js", () => ({
      global: vi.fn((_req: Request, _res: Response, next: NextFunction) => {
        next();
      }),
      api: vi.fn(() => {
        throw new Error("Unexpected error");
      }),
      auth: vi.fn(),
      authGeneral: vi.fn(),
    }));
    const { app } = await import("../../src/app.js");

    const response = await request(app).get("/api");
    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "Server error: please try again later.",
      },
    });
  });

  test("app responds with status 400 when the request body is malformed JSON", async () => {
    const { app } = await import("../../src/app.js");

    const response = await request(app)
      .post("/api")
      .set("Content-Type", "application/json")
      .send('{"broken"');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: "REQUEST_FAILED",
        message: expect.stringContaining("JSON") as unknown,
      },
    });
  });

  test("app responds with status 404 for unknown routes", async () => {
    const { app } = await import("../../src/app.js");

    const response = await request(app).get("/unknown-route");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: {
        code: "NOT_FOUND",
        message: "Route not found: check the URL and HTTP method.",
      },
    });
  });

  test("logs requests the global rate limiter rejects", async () => {
    vi.doMock("../../src/utils/rateLimiter.js", () => ({
      global: vi.fn((_req: Request, res: Response) => {
        res.status(429).end();
      }),
      api: vi.fn(),
      auth: vi.fn(),
      authGeneral: vi.fn(),
    }));
    const { app } = await import("../../src/app.js");
    const { logger } = await import("../../src/utils/logger.js");

    await request(app).get("/api");

    await vi.waitFor(() => {
      expect(logger.info).toHaveBeenCalledWith(
        expect.objectContaining({ path: "/api", status: 429 }),
        "Request completed",
      );
    });
  });

  test("ignores X-Forwarded-For when TRUST_PROXY is unset", async () => {
    const ip = await loggedIpFor("203.0.113.7");

    expect(ip).not.toBe("203.0.113.7");
  });

  test("takes the client IP from X-Forwarded-For through the trusted hops", async () => {
    process.env["TRUST_PROXY"] = "1";

    const ip = await loggedIpFor("198.51.100.1, 203.0.113.7");

    expect(ip).toBe("203.0.113.7");
  });

  test("refuses to start when TRUST_PROXY is true", async () => {
    process.env["TRUST_PROXY"] = "true";

    await expect(import("../../src/app.js")).rejects.toThrow(
      "invalid IP address: true",
    );
  });
});
