# My App

A full-stack TypeScript starter: a React single-page app, an Express REST API, PostgreSQL through Prisma, email/password and OAuth login through BetterAuth, and the testing, CI and deployment setup around them, in one npm workspace. Every feature is a module you can remove, so the same template fits a full-stack app, an API-only service or a frontend-only site.

## What's included

### Web app (`apps/web/`)

- React 19, React Router, Vite with the React Compiler, Tailwind CSS 4
- Pages: Home, Notes (example feature), Log in, Sign up (email and password, GitHub, Google), Forgot and reset password, Profile, and an error page that tells a 404 from a crash
- English and Bosnian/Croatian/Serbian translations with a tiny dependency-free `t()` helper; adding a language is a JSON file and one line
- Light / dark / system theme, switchable and applied before first paint
- Per-page titles, descriptions and share tags, plus a build step that prerenders share previews and writes `sitemap.xml` and `robots.txt`
- Self-hosted Roboto font, notification toasts, accessible navigation (skip link, route announcer) and shared UI components
- `apiMutation` and `useFetchList` helpers for fetching with Zod-validated responses and error notifications
- Optional Sentry error reporting, loaded only when a DSN is set
- Security headers and a strict Content-Security-Policy for Netlify
- Vitest, Testing Library and MSW

### Server (`apps/server/`)

- Express 5 with Helmet, CORS, compression, rate limits, graceful shutdown, and one structured Pino log line per request with tokens removed
- Validated environment variables, a consistent `{ data, message }` / `{ error }` response shape, and `parseRequest` Zod validation that turns bad input into a 400 with the list of issues
- Prisma with PostgreSQL, a seed script, and a `/health` check that includes the database
- BetterAuth with email verification and password reset (Resend), GitHub and Google login, account linking, `USER` / `ADMIN` roles, `isAuthenticated` / `isAdmin` guards and an Origin check against cross-site requests
- Optional Sentry error reporting
- A notes CRUD example showing the route, controller, validation and test pattern
- Vitest unit tests, and Supertest integration tests that run against a real, isolated PostgreSQL database per test file

### Shared (`packages/shared/`)

Zod schemas and constants both sides use: the API response and error shape, the notes schemas, and the password rules. The server validates with the same schema the web app's forms check against, and the web app parses responses with the shape the server sends.

### Tooling

- Node.js 26, ESM, strict TypeScript with a shared base config
- ESLint (type-checked), Prettier and CSpell, configured once at the root
- Playwright end-to-end tests and axe-core accessibility checks (`e2e/`)
- GitHub Actions: lint, type check, formatting, spelling, tests, build, the server image and e2e on every pull request; deployment of the API on pushes to `main`; optional Discord notifications
- Docker Compose (Caddy, API, PostgreSQL) for the server and Netlify config for the web app

## Structure

```text
.
├── apps/
│   ├── server/      Express API, Prisma schema and migrations
│   └── web/         React app
├── packages/
│   └── shared/      Schemas and constants used by both apps
├── e2e/             Playwright end-to-end and accessibility tests
├── caddy/           Reverse proxy config for the API host
├── docs/            Setup, modules, deployment and contributing guides
└── .github/         CI workflows and issue/PR templates
```

All of them are npm workspaces with one lockfile at the root. In development, workspaces import `@my-app/shared` straight from its TypeScript source, so nothing has to be built first.

## Quick start

Requires Node.js 26 and PostgreSQL. See [docs/SETUP.md](./docs/SETUP.md) for details.

```bash
npm install
cp apps/server/.env.example apps/server/.env   # then fill in the database credentials
cp apps/web/.env.example apps/web/.env
npm run db:setup                               # apply migrations + generate the Prisma client
npm run dev
```

The web app runs at <http://localhost:5173> and the API at <http://localhost:3000>. In development the confirmation and password reset links are printed to the server console, so no email service is needed.

## Starting a new project

1. Create the repository from this template and clone it.
2. Replace the placeholders:
   - `my-app` everywhere: the package names and the `@my-app/` workspace scope (including the `@my-app/source` condition in `tsconfig.base.json`, both Vite/Vitest configs, the server's `dev` script and `e2e/playwright.config.ts`), then run `npm install` to regenerate the lockfile
   - `goran1010` (the GitHub owner) in `apps/web/src/components/Footer.tsx` and `.github/ISSUE_TEMPLATE/`
   - `my_app`: database names in the `.env` examples, `e2e/utils/env.ts` and `.github/workflows/ci.yml`
   - `My App`: the display name in the locale files (`app.name` and the copy that mentions it), `apps/web/index.html`, the API index and the email sender name in `apps/server/src/email/sendEmail.ts`, and the tests that check them
   - `example.com`: domains in `apps/web/netlify.toml`, `apps/web/vite.config.ts`, `apps/web/src/utils/envConfig.ts`, `apps/web/scripts/prerender-meta.ts`, the `.env` examples and [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md). Tests use `example.com` addresses as fake data; leave those
   - The favicon in `apps/web/public/favicon.svg`, the share image in `apps/web/public/images/og-images/og-image.png`, and the copyright holder in [LICENSE](./LICENSE)
   - The second language (`apps/web/src/locales/sr.json`), if your project needs a different one - see [Translations](./docs/MODULES.md#translations)
3. Remove the modules the project does not need, following [docs/MODULES.md](./docs/MODULES.md). Replace or remove the notes example either way.
4. If the Prisma schema changed, start the migration history fresh: delete `apps/server/prisma/migrations/` and run `npm run db:migrate -- init`.
5. Add your features: models in `apps/server/prisma/schema.prisma`, routers and controllers in `apps/server/src` mounted in `apps/server/src/routes/apiRouter.ts`, request and response schemas both apps need in `packages/shared/src`, and pages in `apps/web/src/components` registered in `apps/web/src/routes.tsx` and linked from the navbar. Put page copy in the locale files, give public pages a `PageMeta` and add them to `apps/web/scripts/prerender-meta.ts` (see [Page metadata](./docs/MODULES.md#page-metadata-and-share-previews)), and add them to `e2e/tests/a11y.spec.ts`.
6. Configure the deployment settings listed in [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) when you are ready to deploy.

## Commands

Run from the repository root.

| Command                                                 | Description                                                   |
| ------------------------------------------------------- | ------------------------------------------------------------- |
| `npm install`                                           | Install every workspace (also generates the Prisma client)    |
| `npm run dev`                                           | Start the API and the web app together                        |
| `npm run build`                                         | Build the shared package, the API and the web app             |
| `npm test`                                              | Server and web app tests                                      |
| `npm run test:coverage`                                 | The same, with coverage                                       |
| `npm run install:browsers`                              | Download the Playwright browser (first e2e run only)          |
| `npm run test:e2e` / `test:e2e:ui`                      | End-to-end and accessibility tests / in Playwright's UI       |
| `npm run lint` / `typecheck` / `format:check` / `spell` | Static checks (`npm run format` fixes formatting)             |
| `npm run db:migrate -- <name>` / `db:setup`             | Create a migration / apply migrations and generate the client |
| `npm run db:seed` / `db:reset` / `db:studio`            | Seed, reset, or browse the development database               |
| `npm run <script> -w @my-app/<workspace>`               | Run one workspace's script, such as `test:unit` in `server`   |

## Documentation

- [Setup](./docs/SETUP.md): environment variables, database, running and testing
- [Modules](./docs/MODULES.md): what each module contains and how to remove it
- [Deployment](./docs/DEPLOYMENT.md): hosting, secrets, OAuth callbacks
- [Contributing](./docs/CONTRIBUTING.md): workflow and guidelines

## License

[MIT](./LICENSE)
