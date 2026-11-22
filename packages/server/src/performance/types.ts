import type { ReadRows } from "../platform/clickhouse";

export interface ComparedScope extends ReadScope {
  previous: ReadScope;
}

export interface PeriodScope {
  from: string;
  read: ReadRows;
  to: string;
  windowMinutes: number;
}

export interface ReadScope extends PeriodScope {
  bucketSeconds: number;
  environment?: string[] | undefined;
  projectIds: string[];
}
