# Deployment

- **Web app:** a static build (`apps/web/dist`). `apps/web/netlify.toml` configures Netlify; any static host that supports rewrites works
- **API and database:** Docker Compose on any Docker host (Caddy, the Node.js server, PostgreSQL), or the server image on a container platform with a managed PostgreSQL
- **HTTPS:** automatic through Let's Encrypt (Caddy) or the platform, and the static host
- **Email:** Resend with a verified custom domain

## Web app and API addresses

Session cookies must reach the API, and browsers block third-party cookies, so the web app talks to the API in one of two ways:

- **Through the web app's host (default):** the host forwards `/server/*` to the API (the `/server/*` redirect in `apps/web/netlify.toml`), so cookies stay on the web app's domain wherever the API runs. Build the web app with `VITE_SERVER_URL=/server`, and set `OAUTH_CALLBACK_BASE_URL=https://<web app domain>/server` on the server so OAuth callbacks come back the same way. Per-IP rate limits then see the web host's address rather than the user's - see [Client IP addresses](#client-ip-addresses)
- **Directly:** when the API shares the web app's registrable domain (`example.com` and `api.example.com`), the cookies are same-site without a proxy. Build with `VITE_SERVER_URL=https://api.example.com`, leave `OAUTH_CALLBACK_BASE_URL` unset, remove the `/server/*` redirect, and add the API's origin to `connect-src` in the Content-Security-Policy in `netlify.toml`

## Web app on Netlify

Create a Netlify site from the repository with:

- Base directory: empty (the repository root, where the lockfile is)
- Package directory: `apps/web`
- Build command: `npm run build -w @my-app/web`
- Publish directory: `apps/web/dist`
- Environment variables: `VITE_SERVER_URL` (see above), `VITE_SITE_URL` (your site's URL), and optionally `VITE_SENTRY_DSN` in the Production context only

Set your API domain in the `/server/*` redirect in `apps/web/netlify.toml`.

### Share previews

The web app is a single-page app, and social crawlers (Discord, Slack, Facebook, X) do not run JavaScript. The last build step, `apps/web/scripts/prerender-meta.ts`, writes a static `dist/<path>/index.html` for every public page with its title, description and Open Graph tags baked in, and the host serves those files before falling back to the SPA shell. The same step writes `sitemap.xml` and `robots.txt`. All of them use `VITE_SITE_URL`, so set it in the build environment. Previews are a deploy-time snapshot - a page's new copy shows up in shared links after the next deploy.

## API on a Docker host

1. Install Docker on the host and clone the repository. For a private repository, add a read-only [deploy key](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys) so the deploy job's `git pull` works.
2. Copy `.env.production.example` to `.env` next to `docker-compose.yml` and fill in the values.
3. Point the API domain (`DOMAIN`) at the host's IP address. Caddy requests the certificate as soon as it starts, so the DNS record must resolve first.
4. Run `docker compose up -d`. It builds the server image on the host for the first start; from then on the deploy workflow ships the image CI built. The server applies pending migrations on every start.

On a host that already runs a reverse proxy for other apps, remove the `caddy` service and the `caddy/` folder, put the `server` service on that proxy's Docker network under an alias unique to the app, and point the proxy at that alias on port 3000. Leave `db` on the app's own network. `TRUST_PROXY` stays at its default of `1` while that proxy is the only one in front of the server.

## API on a container platform

Platforms that build a Dockerfile from the repository (such as Koyeb, Render or Railway) can run the server image with a managed PostgreSQL instead of the compose stack:

- **Build:** the Dockerfile is `apps/server/Dockerfile`, and the build must start from the repository root, since the image needs `packages/shared` and the root lockfile. On Koyeb, leave **Work directory** empty and set **Dockerfile location** to `apps/server/Dockerfile`: a work directory of `apps/server` leaves the rest of the repository out of the build
- **Port:** the server listens on `PORT`, which Koyeb and most other platforms set themselves; otherwise set it to the port the platform routes to
- **Health check:** an HTTP check on `/health`, which also checks the database
- **Database:** a managed PostgreSQL, with the connection string the provider gives (including its TLS settings) as `DATABASE_URL`
- **Environment:** the server variables from [SETUP.md](./SETUP.md#server-appsserverenvexample) with production values - `NODE_ENV=production`, `WEBAPP_URL` and `SERVER_URL` as public HTTPS URLs, a real `RESEND_API_KEY` - and `TRUST_PROXY` for the platform's proxies (see [Client IP addresses](#client-ip-addresses))
- **Migrations and shutdown:** the image applies pending migrations on every start, and the server finishes in-flight requests when the platform stops an instance with SIGTERM
- **Not needed:** the platform terminates HTTPS, so the compose files, `caddy/` and `.env.production.example` can go - see [Docker deployment](./MODULES.md#docker-deployment)

A platform's own auto-deploy builds every push to `main` without waiting for CI. Protect `main` so it only accepts pull requests whose CI checks passed (repository settings, branch protection, required status checks), or turn auto-deploy off and trigger the platform's deploy from a workflow after CI. `deploy.yml` deploys to a Docker host over SSH and stays skipped without `DEPLOY_HOST`.

## Client IP addresses

The rate limits and the request log identify clients by IP address, and better-auth uses the same address for its own rate limits and each session's recorded IP. Behind proxies the client's address arrives in `X-Forwarded-For`, a header any client can also send, so `TRUST_PROXY` tells the server which entries to believe:

- Unset (the default): none. The client IP is whoever connected, which is right when nothing sits in front of the server, as in local development
- `1`, what `docker-compose.yml` sets for its Caddy: the entry the one proxy in front added
- A larger hop count, or a comma-separated list of the proxies' addresses or subnets, for longer chains
- `true` is refused: it would let any client choose its own address

Too low, and every user appears to come from a proxy and they all share one rate limit. Too high, and clients can claim any address and dodge the limits. When requests carry `X-Forwarded-For` but `TRUST_PROXY` is unset, the rate limiter logs `ERR_ERL_UNEXPECTED_X_FORWARDED_FOR`.

To find the value on a platform that does not document its proxies, deploy with `TRUST_PROXY=1` and compare the `ip` in the server's request log with your own public address:

1. Request any API URL. If the logged `ip` is not yours, raise `TRUST_PROXY` by one and repeat
2. Once it matches, request again with a made-up header: `curl -H "X-Forwarded-For: 192.0.2.1" https://<api domain>/`. If the log shows `192.0.2.1`, the value is one too high

When the web app's host proxies the API (the default in [Web app and API addresses](#web-app-and-api-addresses)), every request reaches the API from that host, so the server sees the host's address instead of the user's, and users the host serves from the same place share the rate limits. Caddy also replaces an incoming `X-Forwarded-For` unless its `trusted_proxies` lists the sender. Trusting the web host's entries needs the address ranges its proxy uses, in Caddy's `trusted_proxies` and as a `TRUST_PROXY` list - a hop count would also trust clients that call the API directly with a made-up header. Without those ranges, call the API directly when per-user rate limits matter.

## Deploying from GitHub Actions

`.github/workflows/deploy.yml` deploys to a Docker host. It runs on pushes to `main`. It runs every CI check, and when the push changed the API, it builds the server image, pushes it to the GitHub Container Registry as `ghcr.io/<owner>/<repository>-server`, and updates the host over SSH: `git pull`, pull the new image, `docker compose up -d`, reload Caddy. The host pulls with the job's own token, so no registry login has to be set up there.

`.github/scripts/api-changed.mjs` decides what counts as an API change: anything in `apps/server/`, `packages/shared/` or `caddy/`, the compose files, `.dockerignore` or `tsconfig.base.json`. The lockfile covers every workspace, so for a lockfile change it compares the server's production dependencies as the old and new lockfile resolve them, and a web-only dependency bump does not deploy. React is the exception: the Prisma CLI in the image needs it for Prisma Studio, so a React bump changes the image too.

The deploy jobs are skipped until `DEPLOY_HOST` is set. Configure in the repository settings:

- Variables: `DEPLOY_HOST` (the host's address), `DEPLOY_USER` (the SSH user) and `DEPLOY_PATH` (the directory of the cloned repository)
- Secret: `DEPLOY_SSH_KEY`, a private key whose public key is in that user's `authorized_keys`
- Optional secret: `DISCORD_WEBHOOK`, to post pushes, pull requests and issues to a Discord channel (`.github/workflows/discord_notification.yml` does nothing without it)

To run compose commands by hand on the host with the CI-built image, add `COMPOSE_FILE` and `SERVER_IMAGE` to its `.env` - see `docker-compose.prod.yml`.

## OAuth callbacks

Register these redirect URIs in the GitHub and Google OAuth app settings, with the base `OAUTH_CALLBACK_BASE_URL` resolves to:

```text
https://example.com/server/api/auth/callback/github   # through the web app's host
https://example.com/server/api/auth/callback/google
https://api.example.com/api/auth/callback/github      # directly
https://api.example.com/api/auth/callback/google
```

## Email

Resend's shared sender (`onboarding@resend.dev`) can only deliver to the Resend account owner's email. To send confirmation and password reset emails to any user, verify your domain in the Resend dashboard and set `RESEND_FROM_EMAIL` to an address on it.

## Error reporting

Create a Sentry project for each app and set `SENTRY_DSN` in the host's `.env` and `VITE_SENTRY_DSN` in the web app's production build environment. Both send nothing while unset. The server reports error-level log lines and crashes; the web app reports render crashes and `console.error` calls, and never sends request bodies. `apps/web/vite.config.ts` publishes source maps so Sentry can show readable stack traces - to keep them off the public site, set `build.sourcemap` to `"hidden"` and upload them to Sentry with `sentry-cli` instead.
