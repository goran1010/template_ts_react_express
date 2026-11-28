import request from "supertest";
import { describe, test, expect } from "vitest";

import { app } from "../../src/app.js";
import { prisma } from "../../src/db/prisma.js";
import { createAndLoginUser } from "../utils/createUserAndLogin.js";
import { createNewUserInput } from "../utils/createNewUserInput.js";

// TRUST_PROXY is unset in tests, so nothing in X-Forwarded-For is trusted
describe("client IP seen by better-auth", () => {
  test("records the connecting address on the session, not a forwarded claim", async () => {
    const agent = request.agent(app).set("X-Forwarded-For", "203.0.113.7");
    const { email } = createNewUserInput();

    const signIn = await createAndLoginUser(agent, { email });
    expect(signIn.status).toBe(200);

    const sessions = await prisma.session.findMany({
      where: { user: { email } },
    });
    expect(sessions).toHaveLength(1);
    expect(sessions[0]?.ipAddress).not.toBe("203.0.113.7");
    expect(sessions[0]?.ipAddress).toBeTruthy();
  });
});
