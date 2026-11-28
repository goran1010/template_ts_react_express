import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";
import { sendError } from "./response.js";

const MINUTE = 60 * 1000;
const isProduction = env.NODE_ENV === "production";

interface RateLimiterOptions {
  max: number;
  message: string;
}

function createRateLimiter({ max, message }: RateLimiterOptions) {
  return rateLimit({
    windowMs: 15 * MINUTE,
    limit: max,
    handler: (_req, res) => {
      sendError(res, {
        status: 429,
        code: "RATE_LIMITED",
        message,
      });
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
}

const global = createRateLimiter({
  max: isProduction ? 500 : 5000,
  message: "Too many requests. Please wait 15 minutes, then try again.",
});

// credential endpoints only - guessable, and they can trigger outbound mail
const auth = createRateLimiter({
  max: isProduction ? 15 : 500,
  message: "Too many login attempts. Please wait 15 minutes, then try again.",
});

// the rest of /api/auth: get-session runs on every full page load, so a
// strict limit here would log active users out of the UI
const authGeneral = createRateLimiter({
  max: isProduction ? 150 : 5000,
  message: "Too many requests. Please wait 15 minutes, then try again.",
});

const api = createRateLimiter({
  max: isProduction ? 100 : 5000,
  message: "Too many API requests. Please wait 15 minutes, then try again.",
});

export { createRateLimiter, global, auth, authGeneral, api };
