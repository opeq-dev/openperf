import { getStepMs } from "@openperf/shared";

import { LIVE_THRESHOLD_MS } from "./constants";

interface GetQueryWindowParams {
  from: string;
  mode?: "buckets" | "list" | undefined;
  now?: Date | undefined;
  to: string;
}

const floorToStep = (ms: number, stepMs: number) => Math.floor(ms / stepMs) * stepMs;

export const getQueryWindow = ({
  from,
  to,
  now = new Date(),
  mode = "buckets",
}: GetQueryWindowParams) => {
  const fromMs = Date.parse(from);
  const toMs = Date.parse(to);
  const stepMs = getStepMs(toMs - fromMs);
  const ageMs = now.getTime() - toMs;

  if (ageMs > Math.max(LIVE_THRESHOLD_MS, stepMs)) {
    return { from, to, ageMs, live: false, stepMs };
  }

  const flooredTo = floorToStep(toMs, stepMs);

  return {
    from: new Date(Math.min(floorToStep(fromMs, stepMs), flooredTo - stepMs)).toISOString(),
    to: new Date(mode === "list" ? flooredTo + stepMs : flooredTo).toISOString(),
    ageMs,
    live: true,
    stepMs,
  };
};
