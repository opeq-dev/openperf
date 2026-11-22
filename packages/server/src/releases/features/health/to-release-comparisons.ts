import type { ReleaseComparison, ReleaseMetrics, ReleaseProjectRow } from "../../types";
import { getReleaseKey } from "../metrics";

interface ToReleaseComparisonsParams {
  components: readonly ReleaseProjectRow[];
  metrics: ReadonlyMap<string, ReleaseMetrics>;
  newIssues: ReadonlyMap<string, number>;
  previous: ReadonlyMap<string, null | ReleaseProjectRow>;
}

export const toReleaseComparisons = (params: ToReleaseComparisonsParams): ReleaseComparison[] => {
  const toSnapshot = (row: ReleaseProjectRow) => ({
    metrics: params.metrics.get(getReleaseKey(row)),
    newIssues: params.newIssues.get(row.id) ?? 0,
  });

  return params.components.map((component) => {
    const prior = params.previous.get(component.id) ?? null;

    return {
      component,
      prior,
      current: toSnapshot(component),
      previous: prior ? toSnapshot(prior) : null,
    };
  });
};
