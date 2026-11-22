const LIVE_STEPS = 200;

const STEP_LADDER_MS = [
  30_000, 60_000, 300_000, 900_000, 1_800_000, 3_600_000, 10_800_000, 21_600_000,
] as const;

export const getStepMs = (spanMs: number): number => {
  const target = spanMs / LIVE_STEPS;
  const [narrowest] = STEP_LADDER_MS;
  return STEP_LADDER_MS.findLast((step) => step <= target) ?? narrowest;
};
