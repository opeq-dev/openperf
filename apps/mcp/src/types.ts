import type { AuditActor, AuditClient, AuditContext } from "@openperf/server/audit";
import type { ClickhouseConnection, TelemetryContext } from "@openperf/server/clickhouse";
import type { Database } from "@openperf/server/postgres";

export interface AuthenticatedPrincipal {
  actor: AuditActor;
  id: string;
  oauthClient: AuditClient | null;
  organizationId: string;
  role: null | string;
  userId: null | string;
  writable: boolean;
}

export interface McpOAuth {
  authorizationServer: string;
  resource: string;
  verifyAccessToken: VerifyAccessToken;
}

export interface ToolDeps {
  audit: AuditContext;
  clickhouse: Pick<ClickhouseConnection, "insert">;
  database: Database;
  principal: McpPrincipal;
  telemetry: TelemetryContext;
}

export type VerifyAccessToken = (token: string) => Promise<AccessTokenClaims | null>;

interface AccessTokenClaims {
  clientId: string;
  organizationId: string;
  scopes: string[];
  userId: string;
}

interface McpPrincipal {
  canReadAudit: boolean;
  canWrite: boolean;
  organizationId: string;
  userId: null | string;
}
