import { readIsoTime, readText } from "../../../platform/clickhouse";
import type { TelemetryContext } from "../../../platform/clickhouse";
import { readRecentRows } from "./read-recent-rows";

interface ListFingerprintVersionsParams {
  context: TelemetryContext;
  fingerprint: string;
  projectId: string;
}

export const listFingerprintVersions = async ({
  context,
  projectId,
  fingerprint,
}: ListFingerprintVersionsParams) => {
  const rows = await readRecentRows({
    context,
    sql: `SELECT version, min(first_seen) AS first_seen, max(last_seen) AS last_seen
     FROM release_errors_hourly
     WHERE project_id = {projectId:String} AND fingerprint = {fingerprint:String}
     GROUP BY version`,
    parameters: { projectId, fingerprint },
    projectIds: [projectId],
  });

  return rows.map((row) => ({
    version: readText(row.version),
    firstSeenAt: readIsoTime(row.first_seen),
    lastSeenAt: readIsoTime(row.last_seen),
  }));
};
