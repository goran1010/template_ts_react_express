import { describe, test, expect } from "vitest";
import { z } from "zod";
import { parseRequest } from "../../../src/validation/parseRequest.js";
import { RequestValidationError } from "../../../src/errors/RequestValidationError.js";

const schema = z.object({ email: z.email(), age: z.coerce.number().int() });

describe("parseRequest", () => {
  test("returns the parsed output for valid input", () => {
    expect(parseRequest(schema, { email: "a@example.com", age: "42" })).toEqual(
      { email: "a@example.com", age: 42 },
    );
  });

  test("throws a RequestValidationError listing every issue", () => {
    try {
      parseRequest(schema, { email: "nope", age: "x" });
      expect.unreachable("parseRequest should have thrown");
    } catch (error) {
      expect(error).toBeInstanceOf(RequestValidationError);
      const { status, code, issues } = error as RequestValidationError;
      expect(status).toBe(400);
      expect(code).toBe("VALIDATION_ERROR");
      expect(issues.map((issue) => issue.path)).toEqual(["email", "age"]);
    }
  });
});
