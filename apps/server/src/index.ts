import "./sentry.js";
import * as Sentry from "@sentry/node";
import { app } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./utils/logger.js";

const server = app.listen(env.PORT, (error) => {
  if (error) throw error;
  logger.info(`Server listening on port ${env.PORT.toString()}`);
});

let shuttingDown = false;

type ShutdownReason =
  "SIGTERM" | "SIGINT" | "uncaughtException" | "unhandledRejection";

function gracefulShutdown(reason: ShutdownReason, exitCode = 0) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  logger.warn(`${reason} received. Shutting down gracefully...`);

  server.close(() => {
    logger.warn("Process terminated");
    // Sentry sends in the background; a crash report still queued would be
    // lost on exit
    void Sentry.close(2000).finally(() => process.exit(exitCode));
  });

  setTimeout(() => {
    logger.error("Forced shutdown due to timeout");
    process.exit(1);
  }, 10000).unref();
}

process.on("SIGTERM", () => {
  gracefulShutdown("SIGTERM");
});

process.on("SIGINT", () => {
  gracefulShutdown("SIGINT");
});

process.on("uncaughtException", (error) => {
  logger.fatal(error, "Uncaught exception");
  gracefulShutdown("uncaughtException", 1);
});

process.on("unhandledRejection", (reason) => {
  logger.fatal({ err: reason }, "Unhandled rejection");
  gracefulShutdown("unhandledRejection", 1);
});
