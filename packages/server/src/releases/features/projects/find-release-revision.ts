import { ATTR_VCS_REF_HEAD_REVISION } from "@openperf/shared/attributes";

import { type ClickhouseConnection, readOptionalText } from "../../../platform/clickhouse";

interface FindReleaseRevisionParams {
  clickhouse: Pick<ClickhouseConnection, "read">;
  projectId: string;
  version: string;
}

export const findReleaseRevision = async ({
  clickhouse,
  projectId,
  version,
}: FindReleaseRevisionParams) => {
  const rows = await clickhouse.read(
    `WITH (
       SELECT min(first_seen) FROM (
         SELECT first_seen FROM release_transactions_hourly
         WHERE project_id = {projectId:String} AND version = {version:String}
         UNION ALL
         SELECT first_seen FROM release_errors_hourly
         WHERE project_id = {projectId:String} AND version = {version:String}
       )
     ) AS since
     SELECT ref FROM (
       SELECT resource_attributes[{refKey:String}] AS ref, 0 AS priority
       FROM spans
       WHERE project_id = {projectId:String}
         AND start_time >= since AND start_time < since + INTERVAL 1 DAY
         AND version = {version:String} AND ref != ''
       LIMIT 1
       UNION ALL
       SELECT resource_attributes[{refKey:String}] AS ref, 1 AS priority
       FROM error_events
       WHERE project_id = {projectId:String}
         AND timestamp >= since AND timestamp < since + INTERVAL 1 DAY
         AND version = {version:String} AND ref != ''
       LIMIT 1
     )
     ORDER BY priority
     LIMIT 1`,
    { projectId, version, refKey: ATTR_VCS_REF_HEAD_REVISION },
  );

  return readOptionalText(rows[0]?.ref);
};
