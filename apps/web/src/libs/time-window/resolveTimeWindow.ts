import { getStepMs } from "@openperf/shared";

import { TIME_RANGE_MS } from "./constants";
import type { TimeRange, TimeWindow, TimeWindowSearch } from "./types";

interface ResolveTimeWindowParams {
  defaultRange: TimeRange;
  now?: number;
  search: TimeWindowSearch;
}

export const resolveTimeWindow = ({
  search,
  defaultRange,
  now = Date.now(),
}: ResolveTimeWindowParams): TimeWindow => {
  const range = search.range ?? defaultRange;

  if (search.from && search.to && search.from < search.to) {
    return { range, from: search.from, to: search.to, custom: true, stepMs: 0 };
  }

  const spanMs = TIME_RANGE_MS[range];
  const stepMs = getStepMs(spanMs);
  const to = Math.floor(now / stepMs) * stepMs;

  return {
    range,
    from: new Date(to - spanMs).toISOString(),
    to: new Date(to).toISOString(),
    custom: false,
    stepMs,
  };
};
