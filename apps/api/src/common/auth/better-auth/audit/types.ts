import type { GenericEndpointContext } from "@better-auth/core";
import type { ClickhouseConnection } from "@openperf/server/clickhouse";
import type { Database } from "@openperf/server/postgres";

export interface AuthAuditDeps {
  clickhouse: Pick<ClickhouseConnection, "command" | "insert">;
  database: Database;
}

export interface AuthAuditParams extends AuthAuditDeps {
  context: GenericEndpointContext;
}

export interface AuthUser {
  email: string;
  id: string;
  name: string;
}
