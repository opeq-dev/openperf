import type { Replayer } from "@rrweb/replay";

import type { BreadcrumbRequest } from "@/features/errors/libs";
import type { LogEvent, ReplayError } from "@/libs/api";

export type ReplayEntry = { category: ReplayEntryCategory; id: string; offsetMs: number } & (
  | { error: ReplayError; kind: "error" }
  | { kind: "log"; log: LogEvent }
  | { kind: "mark"; mark: ReplayMark }
);

export type ReplayEntryCategory = "console" | "errors" | "logs" | "requests";

export type ReplayEvent = Exclude<ConstructorParameters<typeof Replayer>[0][number], string>;

export interface ReplayMark {
  id: number;
  kind: ReplayMarkKind;
  label: string;
  level: string;
  offsetMs: number;
  request?: BreadcrumbRequest;
}

export type ReplayMarkKind =
  | "breadcrumb"
  | "click"
  | "console"
  | "error"
  | "navigation"
  | "request";

export interface ReplayPeriod {
  endMs: number;
  startMs: number;
}

export interface ReplayRecord {
  data: unknown;
  timestamp: number;
  type: number;
}

export interface SegmentRange {
  from: number;
  to: number;
}
