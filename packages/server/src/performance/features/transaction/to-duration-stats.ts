import { readCount, type Row } from "../../../platform/clickhouse";
import { readPercentiles } from "./read-percentiles";

export const toDurationStats = (row: Row | undefined, windowMinutes: number) => {
  const count = readCount(row?.total);

  return {
    count,
    perMinute: count / windowMinutes,
    ...readPercentiles(row),
    failureRate: Number(row?.failure_rate ?? 0),
    users: readCount(row?.users),
  };
};
