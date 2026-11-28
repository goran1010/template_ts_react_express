# Setup

Local development setup. For hosting and production configuration, see [DEPLOYMENT.md](./DEPLOYMENT.md).

## Prerequisites

- Node.js 26 (pinned in [.nvmrc](../.nvmrc); run `nvm use` if you use nvm)
- PostgreSQL, with a user that has `CREATEDB` rights (the test suites create their own databases)

Optional:

- GitHub OAuth credentials for GitHub login (<https://github.com/settings/developers>)
- Google OAuth credentials for Google login (<https://console.cloud.google.com/apis/credentials>)
- A Resend API key - only needed in production; in development the confirmation and password reset links are printed to the server console

## Installation

The repository is one npm workspace: a single install from the root covers the server, the web app, the shared package and the e2e suite, and generates the Prisma client.

```bash
npm install
cp apps/server/.env.example apps/server/.env
cp apps/web/.env.example apps/web/.env
```

Fill in the database credentials and a BetterAuth secret in `apps/server/.env`. The OAuth and Resend placeholders can stay as they are until you need those features - the server starts with them, only GitHub and Google login will not work.

## Environment variables

### Server (`apps/server/.env.example`)

- `NODE_ENV`: `development`, `test` or `production`
- `PORT`: server port, usually `3000`
- `WEBAPP_URL`: web app origin allowed by CORS and BetterAuth
- `TRUST_PROXY`: optional; which proxies in front of the server to believe about the client's IP - leave it unset locally (see [DEPLOYMENT.md](./DEPLOYMENT.md#client-ip-addresses))
- `DATABASE_URL`: PostgreSQL connection string for development
- `TEST_DATABASE_URL`: PostgreSQL connection for server tests (credentials and host only - the suite creates and drops its own databases)
- `SERVER_URL`: public server base URL, used by BetterAuth for links and callbacks
- `BETTER_AUTH_SECRET`: at least 32 characters, generate with `openssl rand -base64 32`
- `OAUTH_CALLBACK_BASE_URL`: optional base for OAuth callbacks, defaults to `SERVER_URL`; set it when the web app's host proxies the API (see [DEPLOYMENT.md](./DEPLOYMENT.md#web-app-and-api-addresses))
- `RESEND_API_KEY` / `RESEND_FROM_EMAIL`: email service, required in production only
- `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`: GitHub OAuth app
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`: Google OAuth app
- `SENTRY_DSN`: optional; leave it unset locally so nothing is reported

Local OAuth callback URLs to register with GitHub and Google: `http://localhost:3000/api/auth/callback/github` and `http://localhost:3000/api/auth/callback/google`.

### Web app (`apps/web/.env.example`)

- `VITE_SERVER_URL`: server base URL used by the React app - `http://localhost:3000` locally
- `VITE_SITE_URL`: optional absolute site URL for canonical links, share tags, `sitemap.xml` and `robots.txt`; defaults to `https://example.com`
- `VITE_SENTRY_DSN`: optional; set it only for production builds

## Translations and themes

Page copy lives in `apps/web/src/locales/` - `en.json` and `sr.json` - and components read it with `t("key")`. Add new copy to every locale file; `__tests__/unit/locales.test.ts` fails when one is missing a key. The navbar switchers cycle the language (system, English, Bosnian/Croatian/Serbian) and the theme (system, light, dark); both choices are stored in `localStorage`. See [MODULES.md](./MODULES.md#translations) to add a language or keep just one.

## Database and running

```bash
npm run db:setup   # apply migrations + generate the Prisma client
npm run db:seed    # optional example data
npm run dev        # server + web app together
```

The web app runs at <http://localhost:5173> and the server at <http://localhost:3000>.

After changing `apps/server/prisma/schema.prisma`, create a migration with `npm run db:migrate -- <migration_name>`.

## Testing

```bash
npm test                                # server + web app
npm run test:coverage
npm run test:unit -w @my-app/server     # one workspace's script
```

Server tests are split into two Vitest projects: `unit` (no database needed) and `integration` (real PostgreSQL); its `test:unit` and `test:integration` scripts run them separately. Integration tests need `TEST_DATABASE_URL`; the database named in it is never used. The setup creates a template database per run (schema from the migrations, no seed data) and a copy of it per test file, and drops them afterwards.

Web app tests use Vitest, Testing Library and MSW. Unhandled requests fail the test, so every request a component makes needs a handler in `apps/web/__tests__/utils/msw.ts` or in the test itself.

### E2E and accessibility tests

Playwright drives the real server and web app in Chromium, and axe-core scans pages for WCAG 2.1 A/AA violations:

```bash
npm run install:browsers   # first run, and after a Playwright upgrade
npm run test:e2e
npm run test:e2e:ui
```

The suite is self-contained: it starts both apps on their own ports (server `3100`, web app `5273`) and resets and seeds its own `my_app_e2e` database (derived from `DATABASE_URL` in `apps/server/.env`, or `E2E_DATABASE_URL` if set), so dev servers and dev data are never touched. On failure, screenshots and traces land in `e2e/test-results/` and a report in `e2e/playwright-report/` (`npm run report -w @my-app/e2e` opens it).

The reset uses `prisma migrate reset --force`. Prisma refuses it when an AI coding agent runs the suite and asks for the user's explicit consent first.

## Quality checks

```bash
npm run lint
npm run typecheck
npm run format:check   # npm run format fixes formatting
npm run spell
```
