import type { DotProps } from "@openperf/deft";

import type { ReleaseStatus } from "@/libs/api";

export const ADOPTION_BUCKET_HOURS = 4;

export const RELEASES_PAGE_SIZE = 50;

export const RELEASE_ISSUES_PAGE_SIZE = 25;

export const releaseStatusTones: Record<ReleaseStatus, NonNullable<DotProps["tone"]>> = {
  pending: "debug",
  healthy: "info",
  degraded: "warning",
  regressed: "error",
};
