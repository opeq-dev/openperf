import { readCount, readOptionalNumber, type Row } from "../../../platform/clickhouse";
import type { DependencyStats } from "./dependency-stats-schema";

export const toDependencyStats = (row: Row | undefined, windowMinutes: number): DependencyStats => {
  const count = readCount(row?.total);

  return {
    count,
    perMinute: count / windowMinutes,
    avg: readOptionalNumber(row?.avg_ms) ?? 0,
    p95: readOptionalNumber(row?.p95_ms) ?? 0,
    failureRate: readOptionalNumber(row?.failure_rate) ?? 0,
    timeSpent: readOptionalNumber(row?.time_spent_ms) ?? 0,
    timeSpentShare: readOptionalNumber(row?.time_spent_share) ?? 0,
    perTransaction: readOptionalNumber(row?.per_transaction) ?? 0,
  };
};
