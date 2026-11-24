import { describe, expect, it, mock } from "bun:test";

import { createTestTelemetryContext } from "../../../platform/clickhouse/libs/testing";
import { buildTestReleaseComponent } from "../../libs/testing";
import * as issues from "../issues";
import * as metrics from "../metrics";

const readReleaseMetrics = mock<typeof metrics.readReleaseMetrics>(() =>
  Promise.resolve(
    new Map([
      [
        metrics.getReleaseKey({ projectId: "web", version: "2.0.0" }),
        metrics.toReleaseMetrics({ errors: { errors: "8" }, transactions: undefined }),
      ],
      [
        metrics.getReleaseKey({ projectId: "web", version: "1.0.0" }),
        metrics.toReleaseMetrics({ errors: { errors: "2" }, transactions: undefined }),
      ],
    ]),
  ),
);

const countReleaseNewIssues = mock<typeof issues.countReleaseNewIssues>(() =>
  Promise.resolve(new Map([["web-2.0.0", 3]])),
);

await mock.module("../metrics", () => ({ ...metrics, readReleaseMetrics }));
await mock.module("../issues", () => ({ ...issues, countReleaseNewIssues }));

const { compareReleaseProjects } = await import("./compare-release-projects");

const current = buildTestReleaseComponent({ version: "2.0.0" });
const prior = buildTestReleaseComponent({ version: "1.0.0" });
const first = buildTestReleaseComponent({ version: "0.1.0", projectId: "api", id: "api-0.1.0" });

describe("compareReleaseProjects", () => {
  it("should read metrics for the releases and their predecessors in one pass", async () => {
    const { context } = createTestTelemetryContext(() => []);
    await compareReleaseProjects({
      context,
      components: [current, first],
      previous: new Map([
        [current.id, prior],
        [first.id, null],
      ]),
      environment: ["production"],
    });
    expect(readReleaseMetrics).toHaveBeenLastCalledWith({
      context,
      refs: [current, first, prior],
      environment: ["production"],
    });
    expect(countReleaseNewIssues).toHaveBeenLastCalledWith(
      expect.objectContaining({ components: [current, first, prior], environment: ["production"] }),
    );
  });
});
