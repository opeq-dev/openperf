import type { MessageDescriptor } from "@lingui/core";

import type { TIME_RANGES } from "./constants";

export interface PeriodLabels {
  compare: MessageDescriptor;
  current: MessageDescriptor;
  previous: MessageDescriptor;
}

export type TimeRange = (typeof TIME_RANGES)[number];

export interface TimeWindow {
  custom: boolean;
  from: string;
  range: TimeRange;
  stepMs: number;
  to: string;
}

export interface TimeWindowControls {
  onCustomChange: (window: { from: string; to: string }) => void;
  onRangeChange: (range: TimeRange) => void;
}

export interface TimeWindowSearch {
  from?: string | undefined;
  range?: TimeRange | undefined;
  to?: string | undefined;
}
