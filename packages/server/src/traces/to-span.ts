import { fromRow, readText, type Row } from "../platform/clickhouse";
import { spanSchema, type TraceSpan } from "./span-schema";

export const toSpan = (row: Row): TraceSpan =>
  fromRow(spanSchema, {
    ...row,
    duration_ns: Number(row.duration_ns),
    http_status_code: row.http_status_code === 0 ? null : row.http_status_code,
    events: row.events ? JSON.parse(readText(row.events)) : [],
  });
