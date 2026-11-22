import {
  getReleaseStatus,
  type ReleaseCounts,
  type ReleaseMetrics,
  type ReleaseProjectRow,
  toReleaseRates,
} from "@openperf/server/releases";

import type { ReleaseProject } from "../response";

interface ToReleaseProjectParams {
  adoption: number[];
  current: ReleaseCounts;
  metrics: ReleaseMetrics | undefined;
  previous: null | ReleaseCounts;
  previousVersion: null | string;
  row: ReleaseProjectRow;
}

export const toReleaseProject = (params: ToReleaseProjectParams): ReleaseProject => {
  const current = toReleaseRates(params.current);
  const previous = params.previous ? toReleaseRates(params.previous) : null;

  return {
    id: params.row.id,
    projectId: params.row.projectId,
    version: params.row.version,
    previousVersion: params.previousVersion,
    ref: params.row.ref,
    status: getReleaseStatus({ current, previous }),
    current,
    previous,
    firstSeenAt: params.metrics?.firstSeenAt ?? null,
    lastSeenAt: params.metrics?.lastSeenAt ?? null,
    adoption: params.adoption,
  };
};
