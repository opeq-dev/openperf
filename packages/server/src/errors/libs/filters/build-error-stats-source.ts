import {
  buildRollupSource,
  errorGroupStatsHourly,
  type Predicate,
  type QueryWindow,
} from "../../../platform/clickhouse";
import type { ErrorGroupsFilter } from "../../types";
import { buildErrorSourceFilter } from "./build-error-source-filter";

interface BuildErrorStatsSourceParams extends Pick<
  ErrorGroupsFilter,
  "environment" | "release" | "service"
> {
  baseline?: QueryWindow | undefined;
  byRelease?: boolean | undefined;
  current: QueryWindow;
  fingerprints?: readonly string[] | undefined;
  keepBaselineOnly?: boolean | undefined;
  projectIds: readonly string[];
}

export const buildErrorStatsSource = ({
  projectIds,
  environment,
  service,
  release,
  current,
  baseline,
  byRelease,
  fingerprints,
  keepBaselineOnly,
}: BuildErrorStatsSourceParams): Predicate => {
  const keys = byRelease ? ["project_id", "fingerprint", "version"] : ["project_id", "fingerprint"];
  const where = buildErrorSourceFilter({ projectIds, fingerprints, environment, service, release });
  const windows = [
    { inCurrent: true, window: { prefix: "current", ...current } },
    ...(baseline ? [{ inCurrent: false, window: { prefix: "baseline", ...baseline } }] : []),
  ].map(({ inCurrent, window }) => ({
    inCurrent,
    source: buildRollupSource({
      rollup: errorGroupStatsHourly,
      where,
      columns: [...keys, "environment", "service_name", "cnt", "users_state", "last_seen"],
      window,
    }),
  }));

  return {
    sql: `SELECT ${keys.join(", ")},
       sumIf(cnt, in_current) AS total,
       uniqCombinedMergeIf(12)(users_state, in_current) AS users,
       groupUniqArrayIf(environment, in_current) AS environments,
       groupUniqArrayIf(service_name, in_current) AS services,
       maxIf(last_seen, in_current) AS last_seen,
       sumIf(cnt, NOT in_current) AS baseline_total
     FROM (
       ${windows
         .map(
           ({ inCurrent, source }) => `SELECT *, ${inCurrent} AS in_current FROM (${source.sql})`,
         )
         .join("\n       UNION ALL\n       ")}
     )
     GROUP BY ${keys.join(", ")}
     HAVING ${keepBaselineOnly ? "total > 0 OR baseline_total > 0" : "total > 0"}`,
    parameters: Object.fromEntries(
      windows.flatMap(({ source }) => Object.entries(source.parameters)),
    ),
  };
};
