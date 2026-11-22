import { unique } from "radashi";

import { type ErrorGroupSort, listErrorGroups } from "../../../errors";
import type { TelemetryContext } from "../../../platform/clickhouse";
import type { ReleaseProjectRow } from "../../types";
import { listReleaseFirstSeen } from "../metrics";
import { toReleaseSince } from "./to-release-since";

interface ListReleaseNewIssuesParams {
  components: readonly ReleaseProjectRow[];
  context: TelemetryContext;
  environment?: readonly string[] | undefined;
  limit: number;
  offset: number;
  sort?: ErrorGroupSort | undefined;
}

export const listReleaseNewIssues = async (params: ListReleaseNewIssuesParams) => {
  const releases = toReleaseSince({
    components: params.components,
    firstSeen: await listReleaseFirstSeen({
      context: params.context,
      refs: params.components,
      environment: params.environment,
    }),
  });

  if (releases.length === 0) {
    return { data: [], total: 0 };
  }

  return listErrorGroups({
    context: params.context,
    projectIds: unique(releases.map((item) => item.projectId)),
    filter: {
      from: new Date(Math.min(...releases.map((item) => Date.parse(item.since)))).toISOString(),
      to: new Date().toISOString(),
      environment: params.environment,
      release: releases,
      since: new Map(releases.map((item) => [item.projectId, item.since])),
      sort: params.sort ?? "firstSeen",
      limit: params.limit,
      offset: params.offset,
    },
  });
};
