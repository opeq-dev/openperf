import { sift } from "radashi";

import type { TelemetryContext } from "../../../platform/clickhouse";
import type { ReleaseComparison, ReleaseProjectRow } from "../../types";
import { countReleaseNewIssues } from "../issues";
import { readReleaseMetrics } from "../metrics";
import { toReleaseComparisons } from "./to-release-comparisons";

interface CompareReleaseProjectsParams {
  components: readonly ReleaseProjectRow[];
  context: TelemetryContext;
  environment?: readonly string[] | undefined;
  previous: ReadonlyMap<string, null | ReleaseProjectRow>;
}

export const compareReleaseProjects = async (
  params: CompareReleaseProjectsParams,
): Promise<ReleaseComparison[]> => {
  const compared = [...params.components, ...sift([...params.previous.values()])];

  const metrics = await readReleaseMetrics({
    context: params.context,
    refs: compared,
    environment: params.environment,
  });

  return toReleaseComparisons({
    components: params.components,
    previous: params.previous,
    metrics,
    newIssues: await countReleaseNewIssues({
      context: params.context,
      components: compared,
      metrics,
      environment: params.environment,
    }),
  });
};
