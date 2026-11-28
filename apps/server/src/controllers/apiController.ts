import { sendSuccess } from "../utils/response.js";
import type { Request, Response } from "express";

function root(_req: Request, res: Response) {
  sendSuccess(res, {
    message: "My App API server is running.",
    data: {
      name: "My App API",
      endpoints: {
        health: "/health",
        api: "/api",
      },
    },
  });
}

export { root };
