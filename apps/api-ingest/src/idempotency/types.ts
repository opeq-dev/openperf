import type { NormalizedError } from "@openperf/server/otlp";

export interface ClaimedErrors {
  errors: NormalizedError[];
  keys: string[];
}
