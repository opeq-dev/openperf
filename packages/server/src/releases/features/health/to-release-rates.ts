import type { ReleaseCounts } from "../../types";
import type { ReleaseRates } from "./release-rates-schema";

export const toReleaseRates = (counts: ReleaseCounts): ReleaseRates => ({
  transactions: counts.transactions,
  errors: counts.errors,
  failureRate: counts.transactions > 0 ? counts.failed / counts.transactions : 0,
  errorsPerK: counts.transactions > 0 ? (counts.errors / counts.transactions) * 1000 : 0,
  newIssues: counts.newIssues,
});
