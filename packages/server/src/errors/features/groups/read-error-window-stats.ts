import { readCount, type TelemetryContext } from "../../../platform/clickhouse";
import { buildErrorStatsSource } from "../../libs/filters";
import type { ErrorWindowStats } from "./error-window-stats-schema";

interface ReadErrorWindowStatsParams {
  context: TelemetryContext;
  fingerprint: string;
  from: string;
  projectId: string;
  to: string;
}

export const readErrorWindowStats = async ({
  context,
  projectId,
  fingerprint,
  from,
  to,
}: ReadErrorWindowStatsParams): Promise<ErrorWindowStats> => {
  const previousFrom = new Date(2 * Date.parse(from) - Date.parse(to)).toISOString();
  const stats = buildErrorStatsSource({
    projectIds: [projectId],
    fingerprints: [fingerprint],
    keepBaselineOnly: true,
    current: context.cache.resolveWindow({ from, to, mode: "list" }),
    baseline: context.cache.resolveWindow({ from: previousFrom, to: from, mode: "list" }),
  });

  const [row] = await context.cache.read({
    sql: `SELECT total, users, baseline_total FROM (${stats.sql})`,
    parameters: stats.parameters,
    projectIds: [projectId],
    window: context.cache.resolveWindow({ from: previousFrom, to, mode: "list" }),
  });

  return {
    events: readCount(row?.total),
    previousEvents: readCount(row?.baseline_total),
    users: readCount(row?.users),
  };
};
