import { SENTRY_DSN } from "./utils/envConfig";

type SentryModule = typeof import("@sentry/react");

// The visitor's connection failing, not a bug. Exact matches, so a lazy
// route chunk that fails to load ("Failed to fetch dynamically imported
// module") still reports.
const NETWORK_FAILURES = [
  /^Failed to fetch$/, // Chromium
  /^NetworkError when attempting to fetch resource\.$/, // Firefox
  /^Load failed$/, // Safari
];

// Loaded in its own chunk and only when a DSN is set, so builds without
// Sentry never download it and the app never waits for it to start. Until
// it has loaded, what the SDK catches on its own (uncaught errors, unhandled
// rejections, console.error) is missed; reportError calls wait for it.
const sentry: Promise<SentryModule | null> = SENTRY_DSN
  ? import("@sentry/react").then((Sentry) => {
      Sentry.init({
        dsn: SENTRY_DSN,
        environment: import.meta.env.MODE,
        // the same rule as the server: an error-level log becomes an issue
        integrations: [Sentry.captureConsoleIntegration({ levels: ["error"] })],
        ignoreErrors: NETWORK_FAILURES,
        // the default appends the host to the real error's message, which the
        // exact matches above would then miss
        enhanceFetchErrorMessages: false,
        denyUrls: [
          /^chrome-extension:\/\//,
          /^moz-extension:\/\//,
          /^safari-web-extension:\/\//,
        ],
        // sign-in and sign-up request bodies carry passwords
        dataCollection: { httpBodies: [] },
      });
      return Sentry;
    })
  : Promise.resolve(null);

function reportError(error: unknown) {
  void sentry.then((Sentry) => Sentry?.captureException(error));
}

export { reportError };
