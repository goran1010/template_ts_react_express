# Built from the repository root (docker build -f apps/server/Dockerfile .):
# the server depends on the shared workspace package and the root lockfile.

# Build stage: installs devDependencies (TypeScript) and compiles; the
# production stage copies out only the result.
FROM node:26-slim AS build

WORKDIR /app

# package files before source, so an unchanged lockfile keeps the expensive
# npm ci layer cached. npm ci checks every workspace against the lockfile, so
# each workspace's package.json is needed even when only the server installs.
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/server/package.json apps/server/
COPY apps/web/package.json apps/web/
COPY e2e/package.json e2e/
# the server's postinstall generates the Prisma client from the schema
COPY apps/server/prisma apps/server/prisma/
COPY apps/server/prisma.config.ts apps/server/

RUN npm ci --workspace=@my-app/server --include-workspace-root

COPY packages/shared packages/shared/
COPY apps/server apps/server/

RUN npm run build --workspace=@my-app/shared \
  && npm run build --workspace=@my-app/server

# Production stage: only what the server needs at runtime - no TypeScript
# compiler, no devDependencies.
FROM node:26-slim AS production

# Prisma needs OpenSSL to talk to the database.
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production

WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/server/package.json apps/server/
COPY apps/web/package.json apps/web/
COPY e2e/package.json e2e/
COPY apps/server/prisma apps/server/prisma/
COPY apps/server/prisma.config.ts apps/server/

# Production dependencies include the prisma CLI, lockfile-pinned - it runs
# `prisma migrate deploy` on container startup (see CMD below).
RUN npm ci --omit=dev --workspace=@my-app/server

COPY --from=build /app/packages/shared/dist packages/shared/dist/
COPY --from=build /app/apps/server/dist apps/server/dist/

# Run as the unprivileged node user (built into the official image) so a
# compromised server process doesn't get root inside the container. The app
# only reads its files, so root-owned COPY output is fine.
USER node

WORKDIR /app/apps/server

EXPOSE 3000

# Migrations need the database, which only exists at runtime. exec makes node
# the container's main process, so `docker stop` reaches its SIGTERM handler
# and it shuts down gracefully.
CMD ["sh", "-c", "npx prisma migrate deploy && exec node dist/index.js"]
