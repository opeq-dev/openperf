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
COPY config config
COPY packages packages
COPY apps/web apps/web
RUN bun run --cwd apps/web build

FROM oven/bun:1.4.4-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/apps/web/dist dist

EXPOSE 3000
CMD ["bun", "run", "dist/server/server.js"]
