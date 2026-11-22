import { readCount, readOptionalNumber, readText, type Row } from "../../../platform/clickhouse";

export const toOpBreakdown = (row: Row) => ({
  op: readText(row.op),
  count: readCount(row.total),
  timeSpent: readOptionalNumber(row.time_spent_ms) ?? 0,
  p95: readOptionalNumber(row.p95) ?? 0,
});
