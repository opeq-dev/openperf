import { MAX_CLOCK_DRIFT_MS } from "./constants";

let originMs = performance.timeOrigin;

export const toEpochMs = (performanceMs: number): number => {
  const elapsedMs = performance.now();
  const wallMs = Date.now();

  if (Math.abs(wallMs - originMs - elapsedMs) > MAX_CLOCK_DRIFT_MS) {
    originMs = wallMs - elapsedMs;
  }

  return originMs + performanceMs;
};
