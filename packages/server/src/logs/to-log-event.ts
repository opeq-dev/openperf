import { type LogEvent, logEvent } from "../otlp";
import { fromRow, type Row } from "../platform/clickhouse";

export const toLogEvent = (row: Row): LogEvent => fromRow(logEvent, row);
