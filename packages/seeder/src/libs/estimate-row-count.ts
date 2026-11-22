import type { SeedPlatform } from "./constants";
import { isSeededPlatform } from "./is-seeded-platform";
import type { SeedRates } from "./resolve-rates";

interface EstimateRowCountParams {
  days: number;
  platform: SeedPlatform;
  rates: SeedRates;
}

export const estimateRowCount = (params: EstimateRowCountParams): number =>
  params.days *
  ((isSeededPlatform({ seed: params.platform, platform: "server" })
    ? params.rates.transactionsPerDay * 8
    : 0) +
    (isSeededPlatform({ seed: params.platform, platform: "browser" })
      ? params.rates.pageViewsPerDay * 3
      : 0) +
    60);
