import type { RedisClient } from "bun";

import type { ClickhouseConnection } from "../clickhouse";

export interface HealthChecks {
  clickhouse: Pick<ClickhouseConnection, "ping">;
  postgres: PostgresHealthClient;
  redis: Pick<RedisClient, "send">;
}

export type HealthServer = Pick<Bun.Server<undefined>, "requestIP">;

export type Healthz = (request: Request, server: HealthServer) => Promise<Response>;

export interface PostgresHealthClient {
  (strings: TemplateStringsArray): PromiseLike<unknown> & { cancel?: () => unknown };
}
