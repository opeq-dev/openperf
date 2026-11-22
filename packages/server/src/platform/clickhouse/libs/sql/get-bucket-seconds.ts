const NARROWEST = 60;

const COARSEST = 604_800;

const STEPS = [NARROWEST, 300, 900, 1800, 3600, 10_800, 21_600, 43_200, 86_400, 172_800, COARSEST];

interface GetBucketSecondsParams {
  buckets: number;
  from: string;
  to: string;
}

export const getBucketSeconds = ({ from, to, buckets }: GetBucketSecondsParams) => {
  const target = Math.abs(Date.parse(to) - Date.parse(from)) / 1000 / Math.max(1, buckets);

  if (!Number.isFinite(target)) {
    return COARSEST;
  }

  const next = STEPS.findIndex((step) => step > target);

  if (next === -1) {
    return COARSEST;
  }

  const lower = STEPS[next - 1] ?? NARROWEST;
  const upper = STEPS[next] ?? COARSEST;
  return target / lower < upper / target ? lower : upper;
};
