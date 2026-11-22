import type { ClickhouseConnection } from "@openperf/server/clickhouse";
import { type Database, errorGroup } from "@openperf/server/postgres";
import { and, eq, inArray } from "drizzle-orm";

interface CheckTriageParams {
  connection: ClickhouseConnection;
  database: Database;
  projectIds: readonly string[];
  skip?: null | string | undefined;
}

export const checkTriage = async (params: CheckTriageParams) => {
  const resolved = (
    await params.database
      .select({
        projectId: errorGroup.projectId,
        fingerprint: errorGroup.fingerprint,
        changedAt: errorGroup.statusChangedAt,
      })
      .from(errorGroup)
      .where(
        and(inArray(errorGroup.projectId, params.projectIds), eq(errorGroup.status, "resolved")),
      )
  ).filter((group) => group.fingerprint !== params.skip);

  if (resolved.length === 0) {
    return;
  }

  const late = await params.connection.read<{ fingerprint: string }>(
    `SELECT DISTINCT fingerprint FROM error_events
     WHERE project_id IN {projectIds:Array(String)}
       AND fingerprint IN {fingerprints:Array(String)}
       AND timestamp > parseDateTime64BestEffortOrNull(
         {changedAt:Map(String, String)}[concat(project_id, ':', fingerprint)], 6, 'UTC')`,
    {
      projectIds: params.projectIds,
      fingerprints: resolved.map((group) => group.fingerprint),
      changedAt: Object.fromEntries(
        resolved.map((group) => [
          `${group.projectId}:${group.fingerprint}`,
          group.changedAt.toISOString(),
        ]),
      ),
    },
  );

  if (late.length > 0) {
    throw new Error(
      `Resolved error groups received later events (R10): ${late.map((row) => row.fingerprint).join(", ")}`,
    );
  }
};
