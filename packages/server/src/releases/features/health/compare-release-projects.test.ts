import { describe, expect, it, vi } from "vite-plus/test";

import { createTestTelemetryContext } from "../../../platform/clickhouse/libs/testing";
import { buildTestReleaseComponent } from "../../libs/testing";
import { countReleaseNewIssues } from "../issues";
import { readReleaseMetrics } from "../metrics";
import { compareReleaseProjects } from "./compare-release-projects";

vi.mock(import("../metrics"), async (importOriginal) => {
  const original = await importOriginal();

  return {
    ...original,
    readReleaseMetrics: vi.fn<typeof original.readReleaseMetrics>(() =>
      Promise.resolve(
        new Map([
          [
            original.getReleaseKey({ projectId: "web", version: "2.0.0" }),
            original.toReleaseMetrics({ errors: { errors: "8" }, transactions: undefined }),
          ],
          [
            original.getReleaseKey({ projectId: "web", version: "1.0.0" }),
            original.toReleaseMetrics({ errors: { errors: "2" }, transactions: undefined }),
          ],
        ]),
      ),
    ),
  };
});

vi.mock(import("../issues"), async (importOriginal) => {
  const original = await importOriginal();

  return {
    ...original,
    countReleaseNewIssues: vi.fn<typeof original.countReleaseNewIssues>(() =>
      Promise.resolve(new Map([["web-2.0.0", 3]])),
    ),
  };
});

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
    expect(vi.mocked(readReleaseMetrics)).toHaveBeenLastCalledWith({
      context,
      refs: [current, first, prior],
      environment: ["production"],
    });
    expect(vi.mocked(countReleaseNewIssues)).toHaveBeenLastCalledWith(
      expect.objectContaining({ components: [current, first, prior], environment: ["production"] }),
    );
  });
});
