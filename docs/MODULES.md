# Modules

The template is built from modules that can be removed independently. Each section lists what belongs to a module and the edits needed to remove it. Paths are relative to the workspace a section names (`apps/server/`, `apps/web/`, `packages/shared/`, `e2e/`) unless they start from the repository root. Removing in the order below avoids dangling references:

1. [Notes example](#notes-example) - always remove or replace it
2. [Auth](#auth) - needs the database
3. [Database](#database) - remove the notes example and auth first
4. [Translations](#translations)
5. [Theme switcher](#theme-switcher)
6. [Fonts](#fonts)
7. [Page metadata and share previews](#page-metadata-and-share-previews)
8. [Sentry](#sentry)
9. [E2E tests](#e2e-tests)
10. [Docker deployment](#docker-deployment)
11. [Discord notifications](#discord-notifications)
12. [Web app](#web-app) - for an API-only project
13. [Server](#server) - for a frontend-only project

After removing anything, run `npm run lint`, `npm run typecheck` and `npm test` (and `npm run test:e2e` while the e2e suite exists). TypeScript points at any reference you missed. `git grep -n` for the module's name (for example `note` or `authClient`) is a quick double check. Uninstall packages from the workspace that declares them, such as `npm uninstall resend -w @my-app/server`.

Translation keys a removed module used can stay in the locale files without breaking anything, but delete them to keep the files tidy - from every locale file, since a test checks that all locale files have the same keys.

When the Prisma schema changes in a fresh project, start the migration history over instead of keeping the template's: delete `apps/server/prisma/migrations/` and run `npm run db:migrate -- init`.

## Notes example

A small CRUD feature that shows the pattern for every layer: a Prisma model, a shared input schema, validated Express routes, a React page that lists and mutates data, and tests at each level. It is public and does not depend on auth.

### Shared

- Delete `src/notes.ts` and remove its exports from `src/index.ts`

### Server

- Delete `src/routes/notesRouter.ts`, `src/controllers/notesController.ts`, `src/validation/noteValidation.ts` and `__tests__/integration/notesRouter.test.ts`
- `src/routes/apiRouter.ts`: remove the `notesRouter` import and its `apiRouter.use` line
- `prisma/schema.prisma`: remove the `Note` model
- `src/db/seed.ts`: replace the notes with your own seed data, or delete the file together with the `seed` line in `prisma.config.ts`, the `db:seed` scripts and the seed step in `e2e/setup/global-setup.ts`
- `__tests__/integration/requestLogging.test.ts` and `rateLimiterMounts.test.ts` request `/api/notes`: point them at one of your own routes
- `notesRouter.test.ts` holds the test that a cross-origin POST to `/api` is rejected - move it to your own router's tests

### Web app

- Delete `src/components/Notes/`, `src/schemas/note.ts` and `__tests__/unit/components/Notes/`
- `src/routes.tsx`: remove the `Notes` import and the `notes` route
- `src/components/Navbar/StandardMenu.tsx` and `MobileMenu.tsx`: remove the Notes link
- `scripts/prerender-meta.ts`: remove the `/notes` route
- Locale files: remove `nav.notes`, `meta.notes` and `notes`
- `__tests__/utils/msw.ts`: remove the `/api/notes` handler
- `__tests__/unit/routes.test.tsx`: remove the `/notes` test and the Notes link assertion
- `__tests__/unit/components/Navbar/Navbar.test.tsx`: remove the Notes link assertion

### E2E

- Delete `tests/notes.spec.ts`
- `tests/a11y.spec.ts`: remove the notes page test
- `tests/smoke.spec.ts`: remove the Notes step from the navigation test

## Auth

BetterAuth with email and password (email verification and password reset through Resend), GitHub and Google login, `USER` / `ADMIN` roles, the `isAuthenticated` / `isAdmin` guards, the Origin check on state-changing `/api` requests, and the log in, sign up, forgot password, reset password and profile pages.

### Shared

- Delete `src/auth.ts` and remove its export from `src/index.ts`

### Server

- Delete `src/auth/`, `src/email/`, `src/config/auth.ts`, `src/expressTypes.d.ts`, `src/routes/usersRouter.ts` and `src/controllers/usersController.ts`
- `src/app.ts`: remove the `toNodeHandler`, `auth`, `verifyOrigin` and `forwardClientIp` imports, the `/api/auth` block (the limiter mounts, `forwardClientIp` and the handler, with their comment), and `verifyOrigin` from the `/api` mount. Without session cookies, CORS no longer needs `credentials: true`
- `src/utils/rateLimiter.ts`: remove the `auth` and `authGeneral` limiters
- `src/utils/requestLogger.ts`: the reset-password redaction in `loggablePath` can go
- `src/sentry.ts`: remove the better-auth check in `beforeSend`
- `src/routes/apiRouter.ts`: remove the `usersRouter` import and its `apiRouter.use` line
- `src/config/env.ts` and `.env.example`: remove `SERVER_URL`, `OAUTH_CALLBACK_BASE_URL`, `BETTER_AUTH_SECRET`, and the `RESEND_*`, `GITHUB_*` and `GOOGLE_*` variables
- `prisma/schema.prisma`: remove the `role` enum and the `user`, `session`, `account` and `verification` models
- Tests: delete `__tests__/integration/clientIp.test.ts`, `__tests__/unit/auth/`, `__tests__/unit/email/`, `__tests__/unit/config/authLogger.test.ts`, `__tests__/utils/`, and `__tests__/integration/usersRouter.test.ts` and `passwordReset.test.ts`; in `__tests__/setup/mocks.setup.ts` remove the email mocks and the `auth` / `authGeneral` limiters; in `__tests__/unit/app.test.ts` remove `auth` and `authGeneral` from the limiter mocks; remove the auth limiter tests from `__tests__/integration/rateLimiterMounts.test.ts`, the reset-token test from `requestLogging.test.ts` and the redaction test from `__tests__/unit/utils/requestLogger.test.ts`; remove the auth variables and their tests from `__tests__/unit/config/env.test.ts`
- `npm uninstall better-auth resend -w @my-app/server`

### Web app

- Delete `src/components/LogIn/`, `SignUp/`, `ForgotPassword/`, `ResetPassword/`, `Profile/`, `src/components/Navbar/Status.tsx`, `src/components/sharedComponents/DividerOr.tsx`, `GitHubLoginLink.tsx` and `GoogleLoginLink.tsx`, `src/utils/authClient.ts`, `src/utils/formValidation.ts`, `src/schemas/auth.ts` and `src/customHooks/useStatusCheck.ts`
- `src/App.tsx`: remove `useStatusCheck` and the `userData` / `setUserData` context values
- `src/contextData/RootContext.ts` and `src/types/index.ts`: remove `userData`, `setUserData` and `UserData`
- `src/routes.tsx`: remove the login, signup, forgot-password, reset-password and profile routes
- `src/components/Navbar/StandardMenu.tsx` and `MobileMenu.tsx`: remove the `Status` item. `StandardMenu` then no longer needs its `setIsMenuOpen` prop - remove it there and in `Navbar.tsx`
- `scripts/prerender-meta.ts`: remove the `/login` and `/signup` routes
- `netlify.toml`: the OAuth avatar hosts in the Content-Security-Policy's `img-src` can go
- Locale files: remove `meta.login`, `meta.signup`, `meta.forgotPassword`, `meta.resetPassword`, `meta.profile`, `nav.login`, `nav.profile`, `auth`, `form`, `validation`, `messages.auth`, `messages.loginStatus`, `profile` and `access`
- Tests: delete `__tests__/unit/components/LogIn/`, `SignUp/`, `ForgotPassword/`, `ResetPassword/`, `Profile/` and `__tests__/utils/makeUser.ts`; remove `userData` from `__tests__/utils/rootContextProvider.ts`, `renderWithProviders.tsx` and `__tests__/unit/components/Notifications.test.tsx`; remove the get-session handler from `__tests__/utils/msw.ts` (if no handlers are left, call `setupServer()` with no arguments); remove the login and signup tests from `__tests__/unit/routes.test.tsx`; keep only the menu test in `__tests__/unit/App.test.tsx` and drop its `authClient` mock; remove the Log In and Profile tests from `__tests__/unit/components/Navbar/Navbar.test.tsx`
- `npm uninstall better-auth -w @my-app/web`

### E2E

- Delete `setup/auth.setup.ts`, `tests/auth.spec.ts` and `tests/password-reset.spec.ts`
- `playwright.config.ts`: remove the `setup` project and the chromium project's `dependencies`
- `tests/a11y.spec.ts`: remove the login, signup, forgot password and reset password tests and the authenticated pages block
- `tests/smoke.spec.ts`: remove the login and signup page tests and the Log In step from the navigation test
- `utils/env.ts`: remove `E2E_USER` and `USER_STORAGE_STATE`; `utils/helpers.ts`: remove `Account` and `logIn`

### CI and deployment

- Remove the auth variables from the top-level `env` in `.github/workflows/ci.yml`, and from `docker-compose.yml` and `.env.production.example`

## Database

Prisma with PostgreSQL, a seed script, the database check in `/health`, and integration tests that each run against their own copy of a freshly migrated database. Remove the notes example and auth first - both use it.

### Server

- Delete `prisma/`, `prisma.config.ts`, `src/db/`, `__tests__/setup/globalSetup.ts` and `__tests__/setup/db.setup.ts`
- `src/controllers/healthController.ts`: drop the `SELECT 1` check and respond with the status only; remove the 503 test from `__tests__/integration/healthRouter.test.ts`
- `src/config/env.ts` and `.env.example`: remove `DATABASE_URL`, `TEST_DATABASE_URL` and the now unused `#getTestEnv` helper
- `__tests__/unit/config/env.test.ts`: test a remaining required variable (for example `WEBAPP_URL`) instead of `DATABASE_URL`, and remove the `TEST_DATABASE_URL` test
- `vitest.config.ts`: remove `globalSetup` and `db.setup.ts` from the integration project, and the `src/generated/**` coverage exclude
- `package.json`: remove the `postinstall` script, `prisma generate &&` from `build` and the `db:*` scripts, then `npm uninstall @prisma/adapter-pg @prisma/client prisma pg @types/pg -w @my-app/server`
- Root `package.json`: remove the `db:*` scripts and the prisma `allowScripts` entries
- Root `.gitignore` and `eslint.config.js`: the `src/generated/` entries can go

### E2E

- Delete `setup/global-setup.ts` and `utils/db.ts`
- `playwright.config.ts`: remove `globalSetup`, the `e2eDatabaseUrl` import and the server's `DATABASE_URL`
- `utils/env.ts`: remove `e2eDatabaseUrl` and its imports
- `npm uninstall pg @types/pg -w @my-app/e2e`

### CI and deployment

- `.github/workflows/ci.yml`: remove the `postgres` services and the database variables from the `test` and `e2e` jobs
- `apps/server/Dockerfile`: remove the Prisma `COPY` lines, the OpenSSL install, and `npx prisma migrate deploy &&` from `CMD` (it can then be `CMD ["node", "dist/index.js"]`)
- `docker-compose.yml` and `.env.production.example`: remove the `db` service, the server's `depends_on`, the `pgdata` volume, `DATABASE_URL` and the `POSTGRES_*` variables

## Translations

Every user-facing string in the web app goes through `t("key")`, backed by one JSON file per language in `apps/web/src/locales/`. `t` reads dot-separated keys (`"auth.login.heading"`) and returns the key itself when a translation is missing, so a gap is visible instead of blank. The language switcher cycles through system, English and Bosnian/Croatian/Serbian; the choice is stored in `localStorage` and sets `<html lang>`. `__tests__/unit/locales.test.ts` fails when a locale file is missing a key that `en.json` has.

Code that runs outside React components receives `t` as an argument (`apiMutation`, the auth handlers, the form validation helpers) and takes message keys rather than messages.

### Add a language

1. Add `apps/web/src/locales/<code>.json` with the same keys as `en.json`
2. `apps/web/src/utils/language.ts`: add the code to `LANGUAGES`, and import the file into `translations`
3. In every locale file, add `language.names.<code>` and `language.switched.<code>`

The locales test lists anything you missed.

### Keep a single language

Recommended for one-language projects: the copy stays in one file, and adding a language later is a JSON file away. In `apps/web/`:

- Delete `src/locales/sr.json`, `src/components/Navbar/LanguageSwitcher.tsx` and `__tests__/unit/components/Navbar/LanguageSwitcher.test.tsx`
- `src/utils/language.ts`: remove the `sr` import and the `sr` entries in `LANGUAGES` and `translations`
- `src/components/Navbar/Navbar.tsx`: remove the `LanguageSwitcher` and read only `t` from the context
- `src/locales/en.json`: remove `language.names.sr` and `language.switched.sr` (or all of `language`, `nav.language` and `nav.toggleLanguageAria`)
- `__tests__/unit/utils/language.test.ts`: remove the `sr` cases
- `e2e/tests/switchers.spec.ts`: remove the language test
- The latin-ext font files are then only needed for accented characters in your copy - see [Fonts](#fonts)

### Remove translations entirely

In `apps/web/`:

- Replace every `t("key")` with its English text from `en.json`, and the message keys passed to `apiMutation`, `useFetchList`, the auth handlers and `applyValidity` with the messages themselves; then drop their `t` parameters
- Delete `src/locales/`, `src/utils/language.ts`, `src/customHooks/useLanguage.ts`, `src/components/Navbar/LanguageSwitcher.tsx`, `__tests__/unit/locales.test.ts`, `__tests__/unit/utils/language.test.ts` and `__tests__/unit/components/Navbar/LanguageSwitcher.test.tsx`
- Remove `Language`, `SetLanguage` and `TFunction` from `src/types/index.ts`, and `language`, `setLanguage` and `t` from `RootContext.ts`, `App.tsx`, `__tests__/utils/rootContextProvider.ts` and `__tests__/unit/components/Notifications.test.tsx`
- `src/components/ErrorPage.tsx`: use plain text instead of `useLanguage`
- `scripts/prerender-meta.ts`: put each route's title and description in the `routes` list instead of reading `en.json`
- `__tests__/setup/setup.ts`: remove the `language` item from `localStorage`; `e2e/tests/switchers.spec.ts`: remove the language test

## Theme switcher

A light / dark / system switcher. The choice is stored in `localStorage` and follows changes made in other tabs, and `public/theme-init.js`, loaded from `<head>` in `index.html`, applies it before first paint, so there is no flash of the wrong theme. It is a file rather than an inline script so the Content-Security-Policy needs no `unsafe-inline`. Dark styles come from the `.dark` class on `<html>`: Tailwind's `dark:` variant and the color tokens in `src/styles/index.css` both key off it.

Removing the switcher keeps dark mode, driven by the operating system setting instead. In `apps/web/`:

- Delete `src/contextData/ThemeContext.ts`, `src/contextData/ThemeProvider.tsx`, `src/customHooks/useTheme.ts`, `src/utils/theme.ts`, `src/components/Navbar/ThemeSwitcher.tsx` and `public/theme-init.js`
- Delete `__tests__/unit/utils/theme.test.ts`, `__tests__/unit/contextData/ThemeProvider.test.tsx`, `__tests__/unit/components/Navbar/ThemeSwitcher.test.tsx` and `__tests__/unit/prePaintTheme.test.ts`
- `src/main.tsx`: remove the `ThemeProvider`; `src/components/Navbar/Navbar.tsx`: remove the `ThemeSwitcher`
- `index.html`: remove the `theme-init.js` script tag and its comment
- `src/styles/index.css`: remove the `@custom-variant dark` line and its comment, and turn the `.dark { ... }` block into `@media (prefers-color-scheme: dark) { :root { ... } }`. Tailwind's default `dark:` variant uses the same media query
- `src/utils/nextInCycle.ts` is shared with the language switcher - delete it if that is gone too
- `src/components/sharedComponents/icons.tsx`: `SunIcon`, `MoonIcon` and `MonitorIcon` can go; locale files: remove `theme`, `nav.theme` and `nav.toggleThemeAria`; `__tests__/setup/setup.ts`: the `matchMedia` stub can go
- `e2e/tests/switchers.spec.ts`: remove the theme test (delete the file if the language test is gone too); `e2e/tests/a11y.spec.ts`: in the dark mode test, remove the assertion that `<html>` has the `dark` class

## Fonts

Roboto, self-hosted from `apps/web/public/fonts/` in four weights. The latin subset is preloaded in `index.html`; the latin-ext subset (accented characters such as č, ć, š, ž and đ) loads only when a page uses those characters, through `unicode-range` in `src/styles/index.css`.

- To use the system font stack instead: delete `public/fonts/`, the `@font-face` blocks and their comment in `src/styles/index.css`, the preload links and their comment in `index.html`, and `"Roboto"` from the `font-family` list
- To use another font: replace the files and the names in the `@font-face` blocks, the preload links and `font-family`. Keep a latin-ext subset when your copy uses accented characters

## Page metadata and share previews

Two parts that can be removed separately:

- **Page metadata**: `src/components/PageMeta.tsx` (built on react-helmet-async) sets each page's title, description, canonical URL and Open Graph / Twitter tags in the running app. Titles also feed `RouteAnnouncer`, which reads them out to screen readers after navigation
- **Share previews**: social crawlers do not run JavaScript, so `scripts/prerender-meta.ts` runs after `vite build` and writes a static `dist/<path>/index.html` for every public page with its tags baked in, plus `sitemap.xml` and `robots.txt`

URLs in both use `VITE_SITE_URL`. The default share image is `public/images/og-images/og-image.png` (1200x630); a page with an `og-image-<key>.png` next to it uses that instead.

### Add a page

Render `<PageMeta title={t("meta.<key>.title")} description={t("meta.<key>.description")} path="/<path>" />` in the page, add `meta.<key>` to every locale file, and add `{ path, key }` to `routes` in `scripts/prerender-meta.ts`. Pages behind login or reached from emails use `<PageMeta title={...} noIndex />` and stay out of the prerender list. Pages with dynamic URLs (such as `/items/:id`) need their data at build time: fetch it from the API in the script and render a page per item.

### Remove share previews only

- Delete `scripts/prerender-meta.ts` and remove `&& node scripts/prerender-meta.ts` from `build` in `package.json`
- Delete `public/images/og-images/` and the `og:image` / `twitter:image` tags in `index.html` if you will not share links

### Remove page metadata too

- Delete `src/components/PageMeta.tsx` and `__tests__/unit/components/PageMeta.test.tsx`, and the `PageMeta` usages in the pages
- `src/main.tsx`: remove the `HelmetProvider`; `src/components/ErrorPage.tsx`: remove the `Helmet` block
- `src/utils/envConfig.ts`: remove `SITE_URL`; `vite.config.ts` and `.env.example`: remove `VITE_SITE_URL`; `index.html`: the Open Graph and Twitter tags can go
- Locale files: the `meta` descriptions can go
- `__tests__/unit/routes.test.tsx`: remove the document title test
- `npm uninstall react-helmet-async -w @my-app/web`
- `RouteAnnouncer` announces `document.title`, which now stays the same on every page - set it per page in an effect, or remove `RouteAnnouncer`

## Sentry

Error reporting for both apps. Each does nothing until its DSN is set: `SENTRY_DSN` for the server, `VITE_SENTRY_DSN` at build time for the web app. The server reports error-level log lines and crashes; the web app loads Sentry in its own chunk and reports render crashes from the error page and `console.error` calls.

### Server

- Delete `src/sentry.ts`
- `src/index.ts`: remove the two Sentry imports, and in `gracefulShutdown` call `process.exit(exitCode)` directly instead of after `Sentry.close`
- `src/config/env.ts` and `.env.example`: remove `SENTRY_DSN`; `__tests__/unit/config/env.test.ts`: remove its tests
- `npm uninstall @sentry/node -w @my-app/server`

### Web app

- Delete `src/sentry.ts`
- `src/main.tsx`: remove `import "./sentry"`
- `src/components/ErrorPage.tsx`: remove the `reportError` import and the effect that calls it; `__tests__/unit/components/ErrorPage.test.tsx`: remove the `reportError` mock and assertions
- `src/utils/envConfig.ts` and `.env.example`: remove `SENTRY_DSN` / `VITE_SENTRY_DSN`
- `netlify.toml`: remove `https://*.sentry.io` from `connect-src`
- `vite.config.ts`: `build.sourcemap` can go
- `npm uninstall @sentry/react -w @my-app/web`

### Deployment

- `docker-compose.yml` and `.env.production.example`: remove `SENTRY_DSN`

## E2E tests

Playwright tests and axe-core accessibility scans that boot the real server and web app.

- Delete `e2e/` and remove it from `workspaces` in the root `package.json`
- Root `package.json`: remove the `test:e2e`, `test:e2e:ui` and `install:browsers` scripts and the `eslint-plugin-playwright` dependency
- Root `eslint.config.js`: remove the playwright import, the `e2e/` ignores and paths, and the `e2e/tests` block
- `.github/workflows/ci.yml`: remove the `e2e` job
- `apps/server/Dockerfile`: remove both `COPY e2e/package.json e2e/` lines
- `.cspell.json`: remove the `e2e/**/*.ts` path

## Docker deployment

The server as a Docker image, run with PostgreSQL behind Caddy (automatic HTTPS) on a Docker host, and deployed by GitHub Actions. The web app deploys to its static host separately.

- Delete `apps/server/Dockerfile`, `.dockerignore`, `docker-compose.yml`, `docker-compose.prod.yml`, `caddy/`, `.env.production.example`, `.github/workflows/deploy.yml` and `.github/scripts/`
- `.github/workflows/ci.yml`: remove the `docker` job
- To run the server image on a container platform instead, keep `apps/server/Dockerfile`, `.dockerignore` and the `docker` CI job, and delete the rest - see [API on a container platform](./DEPLOYMENT.md#api-on-a-container-platform)
- Set `TRUST_PROXY` for whatever proxies are in front of the server instead, or leave it unset if there are none

## Discord notifications

`.github/workflows/discord_notification.yml` posts pushes to `main` and opened, closed and reopened pull requests and issues to a Discord channel. It does nothing until the `DISCORD_WEBHOOK` repository secret is set (Discord channel settings, Integrations, Webhooks).

- Delete `.github/workflows/discord_notification.yml`

## Web app

The React app. Remove it for an API-only project.

- Delete `apps/web/` and the [E2E tests](#e2e-tests), which drive the web app
- Root `package.json`: remove `apps/web` from `workspaces`, point `dev` at the server alone (`npm run dev -w @my-app/server`) and uninstall `concurrently` and the `eslint-plugin-react-*` packages
- Root `eslint.config.js`: remove the React plugin imports, the `apps/web` entries and the `apps/web/{src,__tests__}` block
- `apps/server/Dockerfile`: remove both `COPY apps/web/package.json apps/web/` lines
- `.cspell.json`: the `apps/*/scripts` path can go
- `packages/shared`: anything only the web app used (such as `apiErrorResponseSchema` and `apiSuccessResponseSchema`) can go
- The server keeps `WEBAPP_URL` for CORS (and BetterAuth's trusted origins) - set it to your client's origin

## Server

The Express API. Remove it for a frontend-only project. Remove the [notes example](#notes-example), [auth](#auth), the [database](#database) and [Docker deployment](#docker-deployment) first.

- Delete `apps/server/` and remove it from `workspaces` in the root `package.json`
- Root `package.json`: point `dev` at the web app alone (`npm run dev -w @my-app/web`), uninstall `concurrently`, and remove the `db:*` scripts if any are left
- Root `eslint.config.js`: remove the `apps/server` entries
- `.github/workflows/ci.yml`: remove the server variables from the top-level `env`
- Web app: delete `src/utils/apiMutation.ts`, `src/utils/apiError.ts`, `src/customHooks/useFetchList.ts`, `src/schemas/api.ts` and their tests, `SERVER_URL` in `src/utils/envConfig.ts`, `VITE_SERVER_URL` in `.env.example` and `vite.config.ts`, `messages.apiError` in the locale files, and the `/server/*` redirect in `netlify.toml` - or keep them if the web app talks to another API
- `packages/shared`: delete it too if nothing else uses it, and remove `@my-app/shared` from the web app's dependencies
- E2E: remove the server entry from `webServer` in `playwright.config.ts`
