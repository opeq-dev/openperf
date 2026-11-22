# syntax=docker/dockerfile:1.20
FROM oven/bun:1.4.4-debian AS build

WORKDIR /app

COPY package.json bun.lock bunfig.toml ./
COPY --parents \
  apps/*/package.json \
  packages/*/package.json \
  ./
RUN --mount=type=secret,id=GITHUB_TOKEN,env=GITHUB_TOKEN bun install --frozen-lockfile

COPY tsconfig.base.json ./
COPY packages packages
COPY apps/api-ingest apps/api-ingest
RUN bun run --cwd apps/api-ingest build

FROM oven/bun:1.4.4-debian

WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/node_modules node_modules
COPY --from=build /app/packages packages
COPY --from=build /app/package.json package.json
COPY --from=build /app/apps/api-ingest/package.json apps/api-ingest/package.json
COPY --from=build /app/apps/api-ingest/node_modules apps/api-ingest/node_modules
COPY --from=build /app/apps/api-ingest/dist apps/api-ingest/dist

WORKDIR /app/apps/api-ingest
EXPOSE 4100
CMD ["bun", "dist/main.js"]
