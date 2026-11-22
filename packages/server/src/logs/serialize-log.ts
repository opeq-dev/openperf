import { type LogEvent, logEvent } from "../otlp";
import { toRow } from "../platform/clickhouse";

export const serializeLog = (log: LogEvent) => toRow(logEvent, log);
