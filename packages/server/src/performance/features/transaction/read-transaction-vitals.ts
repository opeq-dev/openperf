import { getLighthouseScore, webVitalNames } from "@openperf/shared";
import { isEmpty } from "radashi";

import {
  browserPagesHourly,
  buildGridQuery,
  buildRollupSource,
  type Predicate,
  readCount,
  readIsoTime,
  type ReadRows,
} from "../../../platform/clickhouse";
import { healthRules, toMetric } from "../../libs/metric";
import {
  buildVitalAggregates,
  buildVitalP75Columns,
  listVitalColumns,
  toVitalMetrics,
} from "../frontend";
import { toVitalBuckets } from "./to-vital-buckets";
import type { TransactionDetail } from "./transaction-detail-schema";

interface ReadPagePeriodParams {
  bucketSeconds: number;
  read: ReadRows;
  where: Predicate;
}

interface ReadTransactionVitalsParams extends ReadPagePeriodParams {
  previous: Pick<ReadPagePeriodParams, "read">;
}

const readPagePeriod = async ({ read, where, bucketSeconds }: ReadPagePeriodParams) => {
  const totals = buildRollupSource({
    rollup: browserPagesHourly,
    where,
    columns: [...listVitalColumns(webVitalNames), "users_state"],
  });
  const series = buildRollupSource({
    rollup: browserPagesHourly,
    where,
    columns: [...webVitalNames.map((name) => `${name}_state`), "users_state"],
    bucketSeconds,
  });

  const [totalRows, seriesRows] = await Promise.all([
    read(
      `SELECT ${buildVitalAggregates(webVitalNames)}, uniqCombinedMerge(12)(users_state) AS users
       FROM (${totals.sql})`,
      totals.parameters,
    ),
    read(
      buildGridQuery({
        sources: {
          stats: `SELECT bucket, ${buildVitalP75Columns(webVitalNames)},
              uniqCombinedMerge(12)(users_state) AS users
            FROM (${series.sql})
            GROUP BY bucket`,
        },
        columns: [
          ...webVitalNames.map((name) => `stats.${name}_p75`),
          "coalesce(stats.users, 0) AS users",
        ],
        joinUseNulls: true,
      }),
      { ...series.parameters, bucketSeconds },
    ),
  ]);

  const vitals = totalRows[0] ? toVitalMetrics(totalRows[0]) : {};
  const buckets = toVitalBuckets(seriesRows);

  return {
    vitals,
    buckets,
    score: {
      value: getLighthouseScore({ vitals }),
      series: buckets.map((bucket) => ({
        timestamp: bucket.timestamp,
        value: getLighthouseScore({
          vitals: Object.fromEntries(
            webVitalNames.flatMap((name) => {
              const p75 = bucket[name];
              return p75 === null ? [] : [[name, { p75 }]];
            }),
          ),
        }),
      })),
    },
    users: {
      value: isEmpty(vitals) ? null : readCount(totalRows[0]?.users),
      series: seriesRows.map((row) => ({
        timestamp: readIsoTime(row.timestamp),
        value: readCount(row.users),
      })),
    },
  };
};

export const readTransactionVitals = async ({
  read,
  where,
  bucketSeconds,
  previous,
}: ReadTransactionVitalsParams): Promise<
  Pick<TransactionDetail, "pageMetrics" | "vitals" | "vitalSeries">
> => {
  const [current, before] = await Promise.all([
    readPagePeriod({ read, where, bucketSeconds }),
    readPagePeriod({ read: previous.read, where, bucketSeconds }),
  ]);

  return isEmpty(current.vitals)
    ? { vitals: null, vitalSeries: null, pageMetrics: null }
    : {
        vitals: current.vitals,
        vitalSeries: { bucketSeconds, buckets: current.buckets },
        pageMetrics: {
          score: toMetric({
            unit: "score",
            rule: healthRules.score,
            current: current.score,
            previous: before.score,
          }),
          users: toMetric({
            unit: "count",
            rule: healthRules.users,
            current: current.users,
            previous: before.users,
          }),
        },
      };
};
