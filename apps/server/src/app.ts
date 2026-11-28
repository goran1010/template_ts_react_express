import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import { toNodeHandler } from "better-auth/node";

import { env } from "./config/env.js";
import { auth } from "./config/auth.js";
import { verifyOrigin } from "./auth/verifyOrigin.js";
import { forwardClientIp } from "./auth/forwardClientIp.js";
import { logger } from "./utils/logger.js";
import { loggablePath, requestLogger } from "./utils/requestLogger.js";
import { sendError } from "./utils/response.js";
import * as rateLimiter from "./utils/rateLimiter.js";
import { RequestValidationError } from "./errors/RequestValidationError.js";
import * as apiController from "./controllers/apiController.js";
import { healthRouter } from "./routes/healthRouter.js";
import { apiRouter } from "./routes/apiRouter.js";

import type { Request, Response, NextFunction } from "express";

const app = express();

// which proxies' X-Forwarded-For entries to believe when resolving req.ip,
// which the rate limits and the request log use (see docs/DEPLOYMENT.md)
app.set("trust proxy", env.TRUST_PROXY);

// before the rate limiter, so rejected (429) requests are logged too
app.use(requestLogger);
app.use(rateLimiter.global);

app.use(helmet());
app.use(compression());
app.use(cors({ origin: env.WEBAPP_URL, credentials: true }));

// BetterAuth must read the raw body before express.json() consumes it.
app.use(
  [
    "/api/auth/sign-in",
    "/api/auth/sign-up",
    "/api/auth/send-verification-email",
    "/api/auth/request-password-reset",
    "/api/auth/reset-password",
  ],
  rateLimiter.auth,
);
app.use("/api/auth", rateLimiter.authGeneral, forwardClientIp);
app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());

app.get("/", apiController.root);
app.use("/health", healthRouter);
app.use("/api", rateLimiter.api, verifyOrigin, apiRouter);

app.use((_req, res) => {
  sendError(res, {
    status: 404,
    code: "NOT_FOUND",
    message: "Route not found: check the URL and HTTP method.",
  });
});

interface ClientHttpError extends Error {
  status: number;
  code?: unknown;
}

function isClientHttpError(error: unknown): error is ClientHttpError {
  if (!(error instanceof Error) || !("status" in error)) return false;
  const { status } = error;
  return typeof status === "number" && status >= 400 && status < 500;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- express only treats 4-arg middleware as an error handler, so _next must stay
app.use((error: unknown, req: Request, res: Response, _next: NextFunction) => {
  const request = { method: req.method, path: loggablePath(req.originalUrl) };

  if (error instanceof RequestValidationError) {
    logger.warn(
      { issues: error.issues, ...request },
      "Request validation failed.",
    );
    sendError(res, {
      status: error.status,
      code: error.code,
      message: error.message,
      issues: error.issues,
    });
    return;
  }

  if (isClientHttpError(error)) {
    logger.warn(
      { err: error, ...request },
      "Request failed with a client error.",
    );
    sendError(res, {
      status: error.status,
      code: "REQUEST_FAILED",
      message: error.message,
    });
    return;
  }

  logger.error({ err: error, ...request }, "Unhandled error.");

  sendError(res, {
    status: 500,
    code: "INTERNAL_SERVER_ERROR",
    message: "Server error: please try again later.",
  });
});

export { app };
