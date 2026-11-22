import type { NormalizedError, NormalizedLog, NormalizedSpan } from "@openperf/server/otlp";
import type { errorGroup } from "@openperf/server/postgres";

export interface NormalizedBatch {
  errors: Routed<NormalizedError>[];
  logs: Routed<NormalizedLog>[];
  rejected: number;
  spans: Routed<NormalizedSpan>[];
}

export interface WrittenBatch {
  errors: number;
  fingerprints: Map<string, string>;
  groups: (typeof errorGroup.$inferSelect)[];
  logs: number;
  spans: number;
}

type Routed<Item> = { projectId: string } & Item;
