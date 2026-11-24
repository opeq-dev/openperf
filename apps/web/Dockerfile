# syntax=docker/dockerfile:1.20
FROM oven/bun:1.4.4-debian AS build
WORKDIR /app

COPY package.json bun.lock bunfig.toml ./
COPY --parents \
  apps/*/package.json \
  packages/*/package.json \
  ./
RUN bun install --frozen-lockfile

COPY tsconfig.base.json ./
COPY config config
COPY packages packages
COPY apps/web apps/web
RUN bun run --cwd apps/web build

FROM oven/bun:1.4.4-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/apps/web/dist dist

USER bun
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=180s --retries=3 \
  CMD ["bun", "-e", "const r = await fetch(`http://127.0.0.1:${process.env.PORT ?? 3000}/health/live`); process.exit(r.ok ? 0 : 1)"]
CMD ["bun", "run", "dist/server/server.js"]
