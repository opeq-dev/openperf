import { type TimeRange, usePageTimeWindow } from "@/libs/time-window";

import { DEFAULT_TIME_RANGE, WINDOW_SEPARATOR } from "./constants";
import { toEntityTimeSearch } from "./toEntityTimeSearch";
import type { EntityTimeSearch } from "./types";

interface UseEntityTimeControlsParams {
  initialNow?: number | undefined;
  onChange: (window: string) => void;
  search: EntityTimeSearch;
}

export const useEntityTimeControls = ({
  initialNow,
  onChange,
  search,
}: UseEntityTimeControlsParams) => ({
  ...usePageTimeWindow({
    search: toEntityTimeSearch(search),
    defaultRange: DEFAULT_TIME_RANGE,
    initialNow,
  }),
  onRangeChange: (range: TimeRange) => onChange(range),
  onCustomChange: (next: { from: string; to: string }) =>
    onChange(`${next.from}${WINDOW_SEPARATOR}${next.to}`),
});
