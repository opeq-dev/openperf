import { createHealthRoutes, createHealthz, type HealthChecks } from "@openperf/server/health";
import { createProxyTrust, isTrustedRequest, type RateLimiter } from "@openperf/server/http";
import type { IngestPipeline } from "@openperf/server/ingest";
import { logRoutes } from "@openperf/server/logging";

import type { ProjectKeyResolver } from "../auth/project-key";
import { MAX_IN_FLIGHT_BYTES, OTLP_MAX_BODY_BYTES } from "../config/constants";
import { environment } from "../config/environment";
import { InFlightBytes } from "../http/in-flight-bytes";
import { preflight } from "../http/preflight";
import type { IngestService } from "../ingest/ingest-service";
import type { RequestLimiter } from "./admit-request";
import { otlpRoute, type RouteDeps } from "./otlp-route";
import { replayRoute, type ReplayRouteDeps } from "./replay-route";

interface ServerDeps extends HealthChecks {
  authFailLimiter?: RequestLimiter | undefined;
  deduplicates: boolean;
  ingest: Pick<IngestService, "ingestLogs" | "ingestReplay" | "ingestTraces">;
  ipLimiter: RequestLimiter;
  limiter: RequestLimiter;
  pipeline: Pick<IngestPipeline, "stats">;
  replayLimiter: RateLimiter;
  replayRateLimiter: RateLimiter;
  resolveKey: ProjectKeyResolver;
  reusePort?: boolean;
  storage: ReplayRouteDeps["storage"];
}

export const createServer = (deps: ServerDeps) => {
  const routes: RouteDeps = {
    authFailLimiter: deps.authFailLimiter,
    deduplicates: deps.deduplicates,
    inFlight: new InFlightBytes(MAX_IN_FLIGHT_BYTES),
    ingest: deps.ingest,
    ipLimiter: deps.ipLimiter,
    isTrustedProxy: createProxyTrust(environment.TRUSTED_PROXIES),
    limiter: deps.limiter,
    resolveKey: deps.resolveKey,
    maxBodyBytes: OTLP_MAX_BODY_BYTES,
  };

  return Bun.serve({
    port: environment.PORT,
    reusePort: deps.reusePort ?? false,
    maxRequestBodySize: OTLP_MAX_BODY_BYTES,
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
          required: [],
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
