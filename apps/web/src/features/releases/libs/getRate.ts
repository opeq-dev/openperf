import type { ReleaseRates } from "@/libs/api";

type ReleaseRate = "errorsPerK" | "failureRate";

export const getRate = (
  stats: Pick<ReleaseRates, "transactions" | ReleaseRate>,
  rate: ReleaseRate,
) => (stats.transactions > 0 ? stats[rate] : null);
