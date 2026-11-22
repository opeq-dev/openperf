import { buildColumnList } from "../platform/clickhouse";
import { spanSchema } from "./span-schema";

export const SPAN_COLUMNS = buildColumnList(spanSchema);

export const TRACE_LOG_LIMIT = 10;

export const TRACE_SPAN_LIMIT = 5000;
