import type { Replayer } from "@rrweb/replay";

import type { BreadcrumbRequest } from "@/features/errors/libs";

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
