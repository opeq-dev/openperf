import type { NormalizedError, NormalizedLog, NormalizedSpan } from "@openperf/server/otlp";
import type { errorGroup } from "@openperf/server/postgres";

export interface NormalizedBatch {
  errors: NormalizedError[];
  logs: NormalizedLog[];
  rejected: number;
  spans: NormalizedSpan[];
}

export interface WrittenBatch {
  errors: number;
  fingerprints: Map<string, string>;
  groups: (typeof errorGroup.$inferSelect)[];
  logs: number;
  spans: number;
}
