import { logEvent } from "../otlp";
import { buildColumnList } from "../platform/clickhouse";

export const LOG_COLUMNS = buildColumnList(logEvent);
