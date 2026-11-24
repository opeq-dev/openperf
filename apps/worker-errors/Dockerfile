# syntax=docker/dockerfile:1.20
FROM oven/bun:1.4.4-debian AS manifests

WORKDIR /app

COPY package.json bun.lock bunfig.toml ./
COPY --parents \
  apps/*/package.json \
  packages/*/package.json \
  ./

FROM manifests AS deps

RUN bun install --frozen-lockfile --production --filter @openperf/worker-errors

FROM manifests AS build

RUN bun install --frozen-lockfile

COPY tsconfig.base.json ./
COPY packages packages
COPY apps/worker-errors apps/worker-errors
RUN bun run --cwd apps/worker-errors build

FROM oven/bun:1.4.4-debian

WORKDIR /app
ENV NODE_ENV=production

COPY --from=deps /app ./
COPY packages/server packages/server
COPY packages/shared packages/shared
COPY packages/stacktrace packages/stacktrace
COPY --from=build /app/apps/worker-errors/dist apps/worker-errors/dist

WORKDIR /app/apps/worker-errors
USER bun
EXPOSE 4400
HEALTHCHECK --interval=10s --timeout=3s --start-period=180s --retries=3 \
  CMD ["bun", "-e", "const r = await fetch(`http://127.0.0.1:${process.env.PORT ?? 4400}/healthz`); process.exit(r.ok ? 0 : 1)"]
CMD ["bun", "dist/main.js"]
