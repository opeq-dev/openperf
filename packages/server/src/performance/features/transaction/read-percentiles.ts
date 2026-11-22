import type { Row } from "../../../platform/clickhouse";

export const readPercentiles = (row: Row | undefined) => ({
  p50: Number(row?.p50 ?? 0),
  p75: Number(row?.p75 ?? 0),
  p95: Number(row?.p95 ?? 0),
  p99: Number(row?.p99 ?? 0),
});
