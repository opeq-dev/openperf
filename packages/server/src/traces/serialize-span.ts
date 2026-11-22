import { span, type Span } from "../otlp";
import { toRow } from "../platform/clickhouse";

export const serializeSpan = (value: Span) => ({
  ...toRow(span, value),
  http_status_code: value.httpStatusCode ?? 0,
  events: value.events.length > 0 ? JSON.stringify(value.events) : "",
});
