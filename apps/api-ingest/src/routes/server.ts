import { createHealthRoutes, createHealthz, type HealthChecks } from "@openperf/server/health";
import { createProxyTrust, isTrustedRequest, type RateLimiter } from "@openperf/server/http";
import type { IngestPipeline } from "@openperf/server/ingest";
import { logRoutes } from "@openperf/server/logging";

import type { ProjectKeyResolver } from "../auth/project-key";
import { environment } from "../config/environment";
import { preflight } from "../http/preflight";
import type { IngestDeduplicator } from "../idempotency/ingest-deduplicator";
import type { IngestService } from "../ingest/ingest.service";
import { otlpRoute, type RouteDeps } from "./otlp-route";
import { replayRoute, type ReplayRouteDeps } from "./replay-route";

interface ServerDeps extends HealthChecks {
  deduplicator: IngestDeduplicator;
  ingest: Pick<IngestService, "ingestLogs" | "ingestReplay" | "ingestTraces">;
  ipLimiter: RateLimiter;
  limiter: RateLimiter;
  pipeline: Pick<IngestPipeline, "stats">;
  replayLimiter: RateLimiter;
  replayRateLimiter: RateLimiter;
  resolveKey: ProjectKeyResolver;
  storage: ReplayRouteDeps["storage"];
}

export const createServer = (deps: ServerDeps) => {
  const routes: RouteDeps = {
    deduplicator: deps.deduplicator,
    ingest: deps.ingest,
    ipLimiter: deps.ipLimiter,
    isTrustedProxy: createProxyTrust(environment.TRUSTED_PROXIES),
    limiter: deps.limiter,
    resolveKey: deps.resolveKey,
    maxBodyBytes: environment.OTLP_MAX_BODY_BYTES,
  };

  return Bun.serve({
    port: environment.PORT,
    maxRequestBodySize: environment.OTLP_MAX_BODY_BYTES,
    idleTimeout: 30,
    routes: {
      ...logRoutes({
        routes: {
          "/v1/logs": { POST: otlpRoute(routes, "logs"), OPTIONS: preflight },
          "/v1/traces": { POST: otlpRoute(routes, "traces"), OPTIONS: preflight },
          "/v1/replays": {
            POST: replayRoute({
              ...routes,
              ingest: deps.ingest,
              limiter: deps.replayRateLimiter,
              replayLimiter: deps.replayLimiter,
              storage: deps.storage,
            }),
            OPTIONS: preflight,
          },
        },
        isTrustedProxy: routes.isTrustedProxy,
        level: "debug",
      }),
      ...createHealthRoutes(
        createHealthz({
          checks: deps,
          required: ["redis"],
          details: { queues: () => deps.pipeline.stats() },
          isTrusted: (request, server) => {
            return isTrustedRequest({ request, server, isTrustedProxy: routes.isTrustedProxy });
          },
          cacheMs: 2000,
        }),
      ),
    },
    fetch: () => new Response("Not Found", { status: 404 }),
    error: () => Response.json({ statusCode: 500, message: "Internal error" }, { status: 500 }),
  });
};
