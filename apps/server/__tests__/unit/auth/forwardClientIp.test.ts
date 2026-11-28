import { describe, expect, test, vi } from "vitest";
import {
  CLIENT_IP_HEADER,
  forwardClientIp,
} from "../../../src/auth/forwardClientIp.js";

import type { NextFunction, Request, Response } from "express";

function run(ip: string | undefined, headers: Record<string, string> = {}) {
  const req = { ip, headers: { ...headers } } as unknown as Request;
  const next = vi.fn() as unknown as NextFunction;

  forwardClientIp(req, {} as unknown as Response, next);

  return { headers: req.headers, next };
}

describe("forwardClientIp", () => {
  test("sets the header to the IP Express resolved", () => {
    const { headers, next } = run("203.0.113.7");

    expect(headers[CLIENT_IP_HEADER]).toBe("203.0.113.7");
    expect(next).toHaveBeenCalledOnce();
  });

  test("replaces a value the client sent under the same name", () => {
    const { headers } = run("203.0.113.7", { [CLIENT_IP_HEADER]: "1.2.3.4" });

    expect(headers[CLIENT_IP_HEADER]).toBe("203.0.113.7");
  });

  test("removes a client's value when Express has no IP", () => {
    const { headers, next } = run(undefined, {
      [CLIENT_IP_HEADER]: "1.2.3.4",
    });

    expect(headers).not.toHaveProperty(CLIENT_IP_HEADER);
    expect(next).toHaveBeenCalledOnce();
  });
});
