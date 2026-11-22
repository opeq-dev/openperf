import { platforms } from "@openperf/shared";

import { readIsoTime, readOneOf, readText, type Row } from "../../../platform/clickhouse";
import { toDurationStats } from "./to-duration-stats";
import type { TransactionSummary } from "./transaction-summary-schema";

export const toTransactionSummary = (row: Row, windowMinutes: number): TransactionSummary => ({
  transaction: readText(row.transaction),
  op: readText(row.op),
  platform: readOneOf(platforms, row.platform) ?? "unknown",
  serviceName: readText(row.service_name),
  ...toDurationStats(row, windowMinutes),
  lastSeenAt: readIsoTime(row.last_seen),
});
