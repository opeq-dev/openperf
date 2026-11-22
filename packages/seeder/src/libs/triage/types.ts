import type { ErrorGroupStatus } from "@openperf/shared";

export interface TriageAction {
  atMs: number;
  keys: readonly string[];
  silences: boolean;
  status: ErrorGroupStatus;
}
