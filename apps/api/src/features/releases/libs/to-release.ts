import {
  pickTime,
  pickWorstStatus,
  type ReleaseCounts,
  toReleaseRates,
} from "@openperf/server/releases";

import type { Release, ReleaseProject } from "../response";
import type { ReleaseRow } from "../types";
import { sumReleaseCounts } from "./sum-release-counts";

interface ToReleaseParams {
  adoption: number[];
  current: readonly ReleaseCounts[];
  previous: readonly ReleaseCounts[];
  projects: ReleaseProject[];
  row: ReleaseRow;
}

export const toRelease = ({
  row,
  projects,
  current,
  previous,
  adoption,
}: ToReleaseParams): Release => ({
  ...row,
  status: pickWorstStatus(projects.map((project) => project.status)),
  current: toReleaseRates(sumReleaseCounts(current)),
  previous: previous.length > 0 ? toReleaseRates(sumReleaseCounts(previous)) : null,
  firstSeenAt: pickTime(
    projects.map((project) => project.firstSeenAt),
    "earliest",
  ),
  lastSeenAt: pickTime(
    projects.map((project) => project.lastSeenAt),
    "latest",
  ),
  adoption,
  projects,
});
