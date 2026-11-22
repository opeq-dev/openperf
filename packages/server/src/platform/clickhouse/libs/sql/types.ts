import type { QueryParameters } from "../../clickhouse-connection";

export interface Cursor {
  id: string;
  us: bigint;
}

export interface Predicate {
  parameters: QueryParameters;
  sql: string;
}

export interface ReleaseRef {
  projectId: string;
  version: string;
}
