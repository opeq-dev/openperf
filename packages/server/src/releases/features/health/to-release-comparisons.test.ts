import { describe, expect, it } from "vite-plus/test";

import { getReleaseKey, toReleaseMetrics } from "../metrics";
import { toReleaseComparisons } from "./to-release-comparisons";

const createdAt = new Date("2026-09-27T10:00:00.000Z");

const buildComponent = (id: string, version: string) => ({
  id,
  releaseId: `release-${version}`,
  projectId: "web",
  version,
  ref: null,
  createdAt,
  updatedAt: createdAt,
});

describe("toReleaseComparisons", () => {
  it("should pair each version with the previous one of its project", () => {
    const current = buildComponent("c-2", "2.0.0");
    const prior = buildComponent("c-1", "1.0.0");
    const metrics = toReleaseMetrics({ errors: { errors: "3" }, transactions: undefined });
    expect(
      toReleaseComparisons({
        components: [current],
        previous: new Map([["c-2", prior]]),
        metrics: new Map([[getReleaseKey(prior), metrics]]),
        newIssues: new Map([["c-2", 2]]),
      }),
    ).toEqual([
      {
        component: current,
        prior,
        current: { metrics: undefined, newIssues: 2 },
        previous: { metrics, newIssues: 0 },
      },
    ]);
  });

  it("should leave the first version of a project without a baseline", () => {
    const current = buildComponent("c-1", "1.0.0");
    expect(
      toReleaseComparisons({
        components: [current],
        previous: new Map([["c-1", null]]),
        metrics: new Map(),
        newIssues: new Map(),
      }),
    ).toMatchObject([{ prior: null, previous: null }]);
  });
});
