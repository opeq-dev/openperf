import { resolveTimeWindow } from "./resolveTimeWindow";
import type { TimeRange, TimeWindowSearch } from "./types";
import { useTimeWindow } from "./useTimeWindow";

interface UsePageTimeWindowParams {
  defaultRange: TimeRange;
  initialNow?: number | undefined;
  search: TimeWindowSearch;
}

export const usePageTimeWindow = ({ search, defaultRange, initialNow }: UsePageTimeWindowParams) =>
  useTimeWindow({
    initialNow,
    resolve: (now) => resolveTimeWindow({ search, defaultRange, now }),
  });
