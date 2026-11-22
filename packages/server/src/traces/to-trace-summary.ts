import { platforms, spanStatuses } from "@openperf/shared";

import {
  readCount,
  readIsoTime,
  readOneOf,
  readText,
  readTextList,
  type Row,
} from "../platform/clickhouse";
import type { TraceSummary } from "./trace-summary-schema";

export const toTraceSummary = (row: Row): TraceSummary => ({
  projectId: readText(row.project_id),
  traceId: readText(row.trace_id),
  transaction: readText(row.transaction),
  rootName: readText(row.root_name),
  rootOp: readText(row.root_op),
  rootService: readText(row.root_service),
  environment: readText(row.environment),
  platform: readOneOf(platforms, row.platform) ?? "unknown",
  startTime: readIsoTime(row.start_time),
  durationMs: Number(row.duration_us ?? 0) / 1000,
  status: readOneOf(spanStatuses, row.status) ?? "unset",
  spanCount: readCount(row.span_count),
  errorCount: readCount(row.error_count),
  services: readTextList(row.services),
});
