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
COPY apps/mcp apps/mcp
RUN bun run --cwd apps/mcp build

FROM oven/bun:1.4.4-debian

WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /app/node_modules node_modules
COPY --from=build /app/packages packages
COPY --from=build /app/package.json package.json
COPY --from=build /app/apps/mcp/package.json apps/mcp/package.json
COPY --from=build /app/apps/mcp/node_modules apps/mcp/node_modules
COPY --from=build /app/apps/mcp/dist apps/mcp/dist

WORKDIR /app/apps/mcp
EXPOSE 4500
CMD ["bun", "dist/main.js"]
