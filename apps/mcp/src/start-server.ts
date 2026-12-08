import { toAuthorizationServerUrl } from "@openperf/server/access";
import { createCache } from "@openperf/server/cache";
import { ClickhouseConnection, getClickhouseConfig, ReadCache } from "@openperf/server/clickhouse";
import { handleShutdown } from "@openperf/server/health";
import { createProxyTrust } from "@openperf/server/http";
import { configureLogging, logger } from "@openperf/server/logging";
import { createDatabase } from "@openperf/server/postgres";
import { toMcpResourceUrl } from "@openperf/shared";
import { RedisClient } from "bun";
import { createRemoteJWKSet } from "jose";

import { createAccessTokenVerifier } from "./auth/create-access-token-verifier";
import { readEnvironment } from "./environment";
import { createServer } from "./routes/server";

export const startServer = () => {
  const environment = readEnvironment();
  configureLogging({ level: environment.LOG_LEVEL });

  const { client: postgres, database } = createDatabase({
    url: environment.DATABASE_URL,
    maxConnections: environment.DATABASE_MAX_CONNECTIONS,
  });
  const redis = new RedisClient(environment.REDIS_STATE_URL);
  const clickhouse = new ClickhouseConnection(getClickhouseConfig(environment));
  const cache = createCache({
    namespace: "cache",
    redis: { url: environment.REDIS_CACHE_URL },
  });

  const authorizationServer = toAuthorizationServerUrl(environment.API_ORIGIN);
  const resource = toMcpResourceUrl(environment.MCP_ORIGIN);

  const server = createServer({
    port: environment.PORT,
    rateLimitPerMinute: environment.MCP_RATE_LIMIT_PER_MINUTE,
    isTrustedProxy: createProxyTrust(environment.TRUSTED_PROXIES),
    database,
    oauth: {
      authorizationServer,
      resource,
      verifyAccessToken: createAccessTokenVerifier({
        audience: resource,
        issuer: authorizationServer,
        keys: createRemoteJWKSet(
          new URL(
            `${toAuthorizationServerUrl(environment.API_INTERNAL_ORIGIN ?? environment.API_ORIGIN)}/jwks`,
          ),
        ),
      }),
    },
    telemetry: { cache: new ReadCache({ cache, clickhouse }), clickhouse },
    clickhouse,
    postgres,
    redis,
  });
  logger.info({ url: server.url.href }, "Listening");

  handleShutdown({
    stop: async () => {
      await server.stop();
      await clickhouse.close();
      redis.close();
      cache.disconnect();
      await postgres.close();
    },
  });
};
