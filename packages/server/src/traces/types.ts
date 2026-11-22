import type { Platform } from "@openperf/shared";

import type { ReleaseRef } from "../platform/clickhouse";

export interface TraceFilter {
  attributes?: readonly { key: string; value: string }[] | undefined;
  environment?: readonly string[] | undefined;
  errorsOnly?: boolean | undefined;
  from: string;
  minDurationMs?: number | undefined;
  name?: string | undefined;
  platform?: readonly Platform[] | undefined;
  projectIds?: readonly string[] | undefined;
  releaseRefs?: readonly ReleaseRef[] | undefined;
  statusCode?: readonly number[] | undefined;
  to: string;
}

export interface TraceSeriesFilter extends TraceFilter {
  buckets: number;
}
