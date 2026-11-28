import express from "express";
import request from "supertest";
import { describe, test, expect } from "vitest";
import { createRateLimiter } from "../../../src/utils/rateLimiter.js";

function createLimitedApp(max: number) {
  const app = express();
  app.use(createRateLimiter({ max, message: "Slow down." }));
  app.get("/", (_req, res) => {
    res.json({ ok: true });
  });
  return app;
}

describe("createRateLimiter", () => {
  test("lets requests through until the limit is reached", async () => {
    const app = createLimitedApp(2);

    const first = await request(app).get("/");
    const second = await request(app).get("/");

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
  });

  test("responds with status 429 and RATE_LIMITED once the limit is exhausted", async () => {
    const app = createLimitedApp(2);

    await request(app).get("/");
    await request(app).get("/");
    const limited = await request(app).get("/");

    expect(limited.status).toBe(429);
    expect(limited.body).toEqual({
      error: {
        code: "RATE_LIMITED",
        message: "Slow down.",
      },
    });
  });
});
