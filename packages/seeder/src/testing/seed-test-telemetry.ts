import type { ClickhouseConnection } from "@openperf/server/clickhouse";
import type { Database } from "@openperf/server/postgres";

import { buildTelemetrySample } from "../libs/build-telemetry-sample";
import { normalizeBatch, writeBatch } from "../libs/ingest";

interface SeedTestTelemetryParams {
  clickhouse: ClickhouseConnection;
  database: Database;
  environment?: string;
  error?: Parameters<typeof buildTelemetrySample>[0]["error"];
  projectId: string;
  version?: string;
}

export const seedTestTelemetry = async ({
  clickhouse,
  database,
  projectId,
  ...overrides
}: SeedTestTelemetryParams) => {
  const sample = buildTelemetrySample({ projectId, ...overrides });
  const written = await writeBatch({
    connection: clickhouse,
    database,
    projectId,
    resolver: null,
    batch: normalizeBatch({ draft: sample.draft, projectId, nowMs: Date.now() }),
  });
  const [group] = written.groups;

  if (!group) {
    throw new Error("Expected an error group");
  }

  return { traceId: sample.traceId, groupId: group.id, fingerprint: group.fingerprint };
};
