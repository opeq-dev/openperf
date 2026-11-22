import type { ClickhouseConnection } from "@openperf/server/clickhouse";
import { type Database, errorGroup } from "@openperf/server/postgres";
import { and, eq } from "drizzle-orm";

interface CheckTriageParams {
  connection: ClickhouseConnection;
  database: Database;
  projectId: string;
  skip?: null | string | undefined;
}

export const checkTriage = async (params: CheckTriageParams) => {
  const resolved = (
    await params.database
      .select({ fingerprint: errorGroup.fingerprint, changedAt: errorGroup.statusChangedAt })
      .from(errorGroup)
      .where(and(eq(errorGroup.projectId, params.projectId), eq(errorGroup.status, "resolved")))
  ).filter((group) => group.fingerprint !== params.skip);

  if (resolved.length === 0) {
    return;
  }

  const late = await params.connection.read<{ fingerprint: string }>(
    `SELECT DISTINCT fingerprint FROM error_events
     WHERE project_id = {projectId:String}
       AND fingerprint IN {fingerprints:Array(String)}
       AND timestamp > parseDateTime64BestEffortOrNull({changedAt:Map(String, String)}[fingerprint], 6, 'UTC')`,
    {
      projectId: params.projectId,
      fingerprints: resolved.map((group) => group.fingerprint),
      changedAt: Object.fromEntries(
        resolved.map((group) => [group.fingerprint, group.changedAt.toISOString()]),
      ),
    },
  );

  if (late.length > 0) {
    throw new Error(
      `Resolved error groups received later events (R10): ${late.map((row) => row.fingerprint).join(", ")}`,
    );
  }
};
