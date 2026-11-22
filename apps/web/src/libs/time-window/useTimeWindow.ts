import { useEffect, useState } from "react";

import type { TimeWindow } from "./types";

const BOUNDARY_SLACK_MS = 50;

interface UseTimeWindowParams<TWindow> {
  initialNow?: number | undefined;
  resolve: (now: number) => TWindow;
}

export const useTimeWindow = <TWindow extends Pick<TimeWindow, "stepMs" | "to">>({
  resolve,
  initialNow,
}: UseTimeWindowParams<TWindow>): TWindow => {
  const [now, setNow] = useState(() => initialNow ?? Date.now());
  const window = resolve(now);

  useEffect(() => {
    if (window.stepMs === 0) {
      return undefined;
    }

    const delay = Date.parse(window.to) + window.stepMs - Date.now() + BOUNDARY_SLACK_MS;
    const timer = setTimeout(() => setNow(Date.now()), delay);
    return () => clearTimeout(timer);
  }, [window.stepMs, window.to]);

  return window;
};
