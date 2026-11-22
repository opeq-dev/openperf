import type { ClickhouseConnection } from "@openperf/server/clickhouse";
import { createHealthRoutes, createHealthz, type HealthChecks } from "@openperf/server/health";
import { isTrustedRequest } from "@openperf/server/http";
import { logRoutes } from "@openperf/server/logging";

import { mcpRoute, type McpRouteDeps } from "./mcp-route";
import { protectedResourceRoute } from "./protected-resource-route";

interface CreateServerParams extends McpRouteDeps, Omit<HealthChecks, "clickhouse"> {
  clickhouse: Pick<ClickhouseConnection, "insert" | "ping">;
  port: number;
}

export const createServer = (params: CreateServerParams) =>
  Bun.serve({
    port: params.port,
    idleTimeout: 60,
    routes: {
      ...logRoutes({
        isTrustedProxy: params.isTrustedProxy,
        routes: {
          "/mcp": mcpRoute(params),
          "/.well-known/oauth-protected-resource": protectedResourceRoute(params.oauth),
          "/.well-known/oauth-protected-resource/mcp": protectedResourceRoute(params.oauth),
        },
      }),
      ...createHealthRoutes(
        createHealthz({
          checks: params,
          isTrusted: (request, server) => {
            return isTrustedRequest({ request, server, isTrustedProxy: params.isTrustedProxy });
          },
          cacheMs: 2000,
        }),
      ),
    },
    fetch: () => new Response("Not Found", { status: 404 }),
    error: () => {
      return Response.json({ code: "INTERNAL_ERROR", message: "Internal error" }, { status: 500 });
    },
  });
