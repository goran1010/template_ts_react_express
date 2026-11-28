const { VITE_SERVER_URL, VITE_SITE_URL, VITE_SENTRY_DSN } = import.meta.env;

if (typeof VITE_SERVER_URL !== "string") {
  throw new Error("VITE_SERVER_URL is not defined in environment variables");
}

export const SERVER_URL = VITE_SERVER_URL;

export const SITE_URL =
  typeof VITE_SITE_URL === "string" && VITE_SITE_URL !== ""
    ? VITE_SITE_URL
    : "https://example.com";

// set only for production builds, so dev, tests and preview deploys report
// nothing
export const SENTRY_DSN =
  typeof VITE_SENTRY_DSN === "string" && VITE_SENTRY_DSN !== ""
    ? VITE_SENTRY_DSN
    : undefined;
