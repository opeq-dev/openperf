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
COPY apps/worker-errors apps/worker-errors
RUN bun run --cwd apps/worker-errors build

FROM oven/bun:1.4.4-debian

WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/node_modules node_modules
COPY --from=build /app/packages packages
COPY --from=build /app/package.json package.json
COPY --from=build /app/apps/worker-errors/package.json apps/worker-errors/package.json
COPY --from=build /app/apps/worker-errors/node_modules apps/worker-errors/node_modules
COPY --from=build /app/apps/worker-errors/dist apps/worker-errors/dist

WORKDIR /app/apps/worker-errors
EXPOSE 4400
CMD ["bun", "dist/main.js"]
