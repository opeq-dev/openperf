import { TupleParam } from "@clickhouse/client";
import { unique } from "radashi";

import { readCount, readText, type TelemetryContext } from "../../../platform/clickhouse";
import { ERROR_GROUP_REGISTRY } from "../../constants";
import { buildErrorStatsSource } from "../../libs/filters";
import type { ReleaseSince } from "../../types";

interface CountErrorGroupsByReleaseParams {
  context: TelemetryContext;
  environment?: readonly string[] | undefined;
  releases: readonly ReleaseSince[];
  to: string;
}

export const countErrorGroupsByRelease = async ({
  context,
  releases,
  environment,
  to,
}: CountErrorGroupsByReleaseParams) => {
  if (releases.length === 0) {
    return [];
  }

  const projectIds = unique(releases.map((item) => item.projectId));
  const window = context.cache.resolveWindow({
    from: new Date(Math.min(...releases.map((item) => Date.parse(item.since)))).toISOString(),
    to,
    mode: "list",
  });
  const stats = buildErrorStatsSource({
    projectIds,
    environment,
    release: releases,
    current: window,
    byRelease: true,
  });

  const rows = await context.cache.read({
    sql: `SELECT project_id, version, count() AS matched
     FROM (${stats.sql}) AS stats
     INNER JOIN (${ERROR_GROUP_REGISTRY}) AS registry USING (project_id, fingerprint)
     WHERE first_seen >= parseDateTime64BestEffort(
       arrayElement({sinceTimes:Array(String)},
         indexOf({sinceRefs:Array(Tuple(String, String))}, (project_id, version))),
       6, 'UTC')
     GROUP BY project_id, version`,
    parameters: {
      ...stats.parameters,
      projectIds,
      sinceRefs: releases.map((item) => new TupleParam([item.projectId, item.version])),
      sinceTimes: releases.map((item) => item.since),
    },
    projectIds,
    window,
  });

  return rows.map((row) => ({
    projectId: readText(row.project_id),
    version: readText(row.version),
    count: readCount(row.matched),
  }));
};
