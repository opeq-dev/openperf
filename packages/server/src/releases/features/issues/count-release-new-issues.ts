import { countErrorGroupsByRelease } from "../../../errors";
import type { TelemetryContext } from "../../../platform/clickhouse";
import type { ReleaseMetrics, ReleaseProjectRow } from "../../types";
import { getReleaseKey } from "../metrics";
import { toReleaseSince } from "./to-release-since";

interface CountReleaseNewIssuesParams {
  components: readonly ReleaseProjectRow[];
  context: TelemetryContext;
  environment?: readonly string[] | undefined;
  metrics: ReadonlyMap<string, ReleaseMetrics>;
}

export const countReleaseNewIssues = async (
  params: CountReleaseNewIssuesParams,
): Promise<Map<string, number>> => {
  const counts = await countErrorGroupsByRelease({
    context: params.context,
    environment: params.environment,
    releases: toReleaseSince({ components: params.components, firstSeen: params.metrics }),
    to: new Date().toISOString(),
  });
  const byRelease = new Map(counts.map((item) => [getReleaseKey(item), item.count]));

  return new Map(
    params.components.map((component) => [
      component.id,
      byRelease.get(getReleaseKey(component)) ?? 0,
    ]),
  );
};
