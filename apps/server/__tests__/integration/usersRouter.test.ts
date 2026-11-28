import request from "supertest";
import { describe, test, expect } from "vitest";
import { app } from "../../src/app.js";
import { createAndLoginUser } from "../utils/createUserAndLogin.js";
import { createNewUserInput } from "../utils/createNewUserInput.js";
import { deleteUser } from "../utils/deleteUser.js";

describe("BetterAuth endpoints", () => {
  test("sign up creates a user", async () => {
    const userData = createNewUserInput();

    const response = await request(app)
      .post("/api/auth/sign-up/email")
      .set("Content-Type", "application/json")
      .send({
        email: userData.email,
        password: userData.password,
        name: userData.name,
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("user");

    await deleteUser(userData.email);
  });

  test("sign in returns a session for a verified user", async () => {
    const agent = request.agent(app);
    const userData = createNewUserInput();

    const response = await createAndLoginUser(agent, userData);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("token");

    await deleteUser(userData.email);
  });
});

describe("GET /api/users/me", () => {
  test("responds with 401 when not logged in", async () => {
    const response = await request(app).get("/api/users/me");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: {
        code: "AUTH_REQUIRED",
        message: "Authentication required: log in and try again.",
      },
    });
  });

  test("responds with the logged-in user", async () => {
    const agent = request.agent(app);
    const userData = createNewUserInput();
    await createAndLoginUser(agent, userData);

    const response = await agent.get("/api/users/me");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: "Current user retrieved successfully.",
      data: expect.objectContaining({
        email: userData.email,
        role: "USER",
      }) as unknown,
    });

    await deleteUser(userData.email);
  });
});

describe("GET /api/users", () => {
  test("responds with 401 when not logged in", async () => {
    const response = await request(app).get("/api/users");

    expect(response.status).toBe(401);
  });

  test("responds with 403 for a USER", async () => {
    const agent = request.agent(app);
    const userData = createNewUserInput();
    await createAndLoginUser(agent, userData);

    const response = await agent.get("/api/users");

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      error: {
        code: "FORBIDDEN",
        message: "Access denied: admin role is required.",
      },
    });

    await deleteUser(userData.email);
  });

  test("responds with the user list for an ADMIN", async () => {
    const agent = request.agent(app);
    const adminData = createNewUserInput({ role: "ADMIN" });
    await createAndLoginUser(agent, adminData);

    const response = await agent.get("/api/users");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: "Users retrieved successfully.",
      data: [
        expect.objectContaining({ email: adminData.email, role: "ADMIN" }),
      ],
    });

    await deleteUser(adminData.email);
  });
});
