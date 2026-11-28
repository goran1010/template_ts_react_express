import request from "supertest";
import { app } from "../../src/app.js";
import { describe, test, expect } from "vitest";

describe("GET /", () => {
  test("responds with the service index", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: "My App API server is running.",
      data: {
        name: "My App API",
        endpoints: {
          health: "/health",
          api: "/api",
        },
      },
    });
  });
});
