# syntax=docker/dockerfile:1.20
FROM oven/bun:1.4.5-debian AS build

WORKDIR /app

COPY package.json bun.lock bunfig.toml ./
COPY --parents \
  apps/*/package.json \
  packages/*/package.json \
  ./

RUN bun install --frozen-lockfile

COPY tsconfig.base.json ./
COPY packages packages
COPY apps/api-ingest apps/api-ingest
RUN bun run --cwd apps/api-ingest build
RUN cd packages/server && cp "$(bun -e 'console.log(require("dbmate").resolveBinary())')" /app/dbmate

FROM debian:trixie-slim

RUN apt-get update \
  && apt-get install --yes --no-install-recommends ca-certificates \
  && rm -rf /var/lib/apt/lists/* \
  && useradd --uid 1000 --user-group --no-create-home openperf

WORKDIR /app
ENV NODE_ENV=production
ENV PATH=/app:$PATH

COPY --from=build /app/apps/api-ingest/dist/api-ingest /app/dbmate ./
COPY packages/server/src/platform/clickhouse/migrations migrations

ENV INGEST_JOURNAL_DIR=/var/lib/openperf/journal
RUN mkdir -p /var/lib/openperf/journal && chown openperf:openperf /var/lib/openperf/journal
VOLUME /var/lib/openperf/journal

USER openperf
EXPOSE 4100
HEALTHCHECK --interval=10s --timeout=3s --start-period=180s --retries=3 \
  CMD ["api-ingest", "healthcheck"]
CMD ["api-ingest"]
