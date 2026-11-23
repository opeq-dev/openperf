import type { Severity } from "@openperf/shared";

export interface LogFilter {
  environment?: readonly string[] | undefined;
  errorGroup?: { fingerprint: string; projectId: string } | undefined;
  from: string;
  message?: string | undefined;
  session?: { id: string; projectIds: readonly string[] } | undefined;
  severity?: readonly Severity[] | undefined;
  to: string;
  traceId?: string | undefined;
}

export interface LogSeriesFilter extends LogFilter {
  buckets: number;
}
