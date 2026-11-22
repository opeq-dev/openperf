import { releaseStatuses } from "./constants";
import type { ReleaseStatus } from "./release-status-schema";

export const pickWorstStatus = (statuses: readonly ReleaseStatus[]): ReleaseStatus =>
  statuses.reduce<ReleaseStatus>(
    (worst, status) =>
      releaseStatuses.indexOf(status) > releaseStatuses.indexOf(worst) ? status : worst,
    "pending",
  );
