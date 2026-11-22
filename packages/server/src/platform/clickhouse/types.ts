import type { QueryParameters, Row } from "./clickhouse-connection";
import type { ReadCache } from "./libs/read-cache";

export interface CursorPage<Item> {
  data: Item[];
  nextCursor: null | string;
}

export interface OffsetPage<Item> {
  data: Item[];
  total: number;
}

export type ReadRows = (sql: string, parameters?: QueryParameters) => Promise<Row[]>;

export interface TelemetryContext {
  cache: ReadCache;
  clickhouse: { read: ReadRows };
}

export type TelemetryErrorKind = "bad_request" | "not_found";
