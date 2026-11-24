# syntax=docker/dockerfile:1.20
FROM oven/bun:1.4.4-debian AS manifests

WORKDIR /app

COPY package.json bun.lock bunfig.toml ./
COPY --parents \
  apps/*/package.json \
  packages/*/package.json \
  ./

FROM manifests AS deps

RUN bun install --frozen-lockfile --production --filter @openperf/worker-jobs

FROM manifests AS build

RUN bun install --frozen-lockfile

COPY tsconfig.base.json ./
COPY packages packages
COPY apps/worker-jobs apps/worker-jobs
RUN bun run --cwd apps/worker-jobs build

FROM oven/bun:1.4.4-debian

WORKDIR /app
ENV NODE_ENV=production

COPY --from=deps /app ./
COPY packages/seeder packages/seeder
COPY packages/server packages/server
COPY packages/shared packages/shared
COPY packages/stacktrace packages/stacktrace
COPY --from=build /app/apps/worker-jobs/dist apps/worker-jobs/dist

WORKDIR /app/apps/worker-jobs
USER bun
EXPOSE 4200
HEALTHCHECK --interval=10s --timeout=3s --start-period=180s --retries=3 \
  CMD ["bun", "-e", "const r = await fetch(`http://127.0.0.1:${process.env.PORT ?? 4200}/healthz`); process.exit(r.ok ? 0 : 1)"]
CMD ["bun", "dist/main.js"]
