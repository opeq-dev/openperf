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
COPY apps/worker-jobs apps/worker-jobs
RUN bun run --cwd apps/worker-jobs build

FROM oven/bun:1.4.4-debian

WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/node_modules node_modules
COPY --from=build /app/packages packages
COPY --from=build /app/package.json package.json
COPY --from=build /app/apps/worker-jobs/package.json apps/worker-jobs/package.json
COPY --from=build /app/apps/worker-jobs/node_modules apps/worker-jobs/node_modules
COPY --from=build /app/apps/worker-jobs/dist apps/worker-jobs/dist

WORKDIR /app/apps/worker-jobs
EXPOSE 4200
CMD ["bun", "dist/main.js"]
