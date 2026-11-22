import { sift, sum } from "radashi";

import type { TelemetryContext } from "../../../platform/clickhouse";
import type { Database } from "../../../platform/postgres";
import type { ReleaseProjectRow } from "../../types";
import { readReleaseTotals } from "../metrics";
import { findPreviousReleaseProjects } from "../projects";
import { compareReleaseProjects } from "./compare-release-projects";
import { getComparisonStatus } from "./get-comparison-status";
import { pickWorstStatus } from "./pick-worst-status";
import type { ReleaseHealth } from "./release-health-schema";
import { toReleaseStats } from "./to-release-stats";

interface ReadReleaseHealthParams {
  components: readonly ReleaseProjectRow[];
  context: TelemetryContext;
  database: Database;
  environment?: readonly string[] | undefined;
}

export const readReleaseHealth = async ({
  context,
  database,
  components,
  environment,
}: ReadReleaseHealthParams): Promise<ReleaseHealth> => {
  const previous = await findPreviousReleaseProjects({ database, components });
  const priors = sift([...previous.values()]);

  const [comparisons, currentTotals, previousTotals] = await Promise.all([
    compareReleaseProjects({ context, components, previous, environment }),
    readReleaseTotals({ context, refs: components, environment }),
    readReleaseTotals({ context, refs: priors, environment }),
  ]);

  const projects = comparisons.map((item) => ({
    projectId: item.component.projectId,
    status: getComparisonStatus(item),
    version: item.component.version,
    previousVersion: item.prior?.version ?? null,
    current: toReleaseStats(item.current),
    previous: item.previous ? toReleaseStats(item.previous) : null,
  }));

  return {
    total: {
      status: pickWorstStatus(projects.map((project) => project.status)),
      current: toReleaseStats({
        metrics: currentTotals,
        newIssues: sum(comparisons, (item) => item.current.newIssues),
      }),
      previous:
        priors.length > 0
          ? toReleaseStats({
              metrics: previousTotals,
              newIssues: sum(comparisons, (item) => item.previous?.newIssues ?? 0),
            })
          : null,
    },
    projects,
  };
};
