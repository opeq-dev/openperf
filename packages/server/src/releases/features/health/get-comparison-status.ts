import type { ReleaseComparison } from "../../types";
import { getReleaseStatus } from "./get-release-status";
import { toReleaseCounts } from "./to-release-counts";
import { toReleaseRates } from "./to-release-rates";

export const getComparisonStatus = (comparison: ReleaseComparison) =>
  getReleaseStatus({
    current: toReleaseRates(toReleaseCounts(comparison.current)),
    previous: comparison.previous ? toReleaseRates(toReleaseCounts(comparison.previous)) : null,
  });
