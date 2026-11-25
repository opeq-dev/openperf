# syntax=docker/dockerfile:1.20
FROM oven/bun:1.4.5-alpine AS build

WORKDIR /app

COPY package.json bun.lock bunfig.toml ./
COPY --parents \
  apps/*/package.json \
  packages/*/package.json \
  ./

RUN bun install --frozen-lockfile

COPY tsconfig.base.json ./
COPY packages packages
COPY apps/worker-errors apps/worker-errors
RUN bun run --cwd apps/worker-errors build

FROM oven/bun:1.4.5-alpine

RUN deluser bun \
  && addgroup -g 1000 openperf \
  && adduser -u 1000 -G openperf -H -D openperf

WORKDIR /app
ARG OPENPERF_VERSION=source
ENV NODE_ENV=production \
  OPENPERF_VERSION=$OPENPERF_VERSION

COPY --from=build /app/apps/worker-errors/dist/main.js ./
RUN printf '#!/bin/sh\nexec bun --no-env-file /app/main.js "$@"\n' > /usr/local/bin/worker-errors \
  && chmod +x /usr/local/bin/worker-errors

USER openperf
EXPOSE 4400
HEALTHCHECK --interval=10s --timeout=3s --start-period=180s --retries=3 \
  CMD ["worker-errors", "healthcheck"]
CMD ["worker-errors"]
