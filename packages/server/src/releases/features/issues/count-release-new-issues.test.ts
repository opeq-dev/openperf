import { describe, expect, it, vi } from "vite-plus/test";

import * as errors from "../../../errors";
import { createCache } from "../../../platform/cache";
import { ReadCache } from "../../../platform/clickhouse";
import type { ReleaseMetrics, ReleaseProjectRow } from "../../types";
import { getReleaseKey } from "../metrics";
import { countReleaseNewIssues } from "./count-release-new-issues";

vi.mock("../../../errors", async (importOriginal) => ({
  ...(await importOriginal<typeof errors>()),
  countErrorGroupsByRelease: vi.fn<typeof errors.countErrorGroupsByRelease>(() =>
    Promise.resolve([
      { projectId: "web", version: "2.3.0", count: 4 },
      { projectId: "web", version: "2.3.1", count: 1 },
    ]),
  ),
}));

const read = () => Promise.resolve([]);

const createComponent = (version: string): ReleaseProjectRow => ({
  id: `web-${version}`,
  releaseId: `release-${version}`,
  projectId: "web",
  version,
  ref: null,
  createdAt: new Date("2026-09-27T00:00:00.000Z"),
  updatedAt: new Date("2026-09-27T00:00:00.000Z"),
});

const createMetrics = (firstSeenAt: null | string): ReleaseMetrics => ({
  affectedUsers: 0,
  errors: 0,
  failed: 0,
  firstSeenAt,
  issues: 0,
  lastSeenAt: null,
  p50Ns: null,
  p95Ns: null,
  transactions: 0,
  users: 0,
});

describe("countReleaseNewIssues", () => {
  it("should count new groups for each version of the same project apart", async () => {
    const current = createComponent("2.3.1");
    const previous = createComponent("2.3.0");
    const unseen = createComponent("2.4.0");
    const counts = await countReleaseNewIssues({
      context: {
        cache: new ReadCache({
          cache: createCache({ namespace: "test" }),
          clickhouse: { read },
        }),
        clickhouse: { read },
      },
      components: [current, previous, unseen],
      metrics: new Map([
        [getReleaseKey(current), createMetrics("2026-09-28T10:00:00.000Z")],
        [getReleaseKey(previous), createMetrics("2026-09-20T10:00:00.000Z")],
        [getReleaseKey(unseen), createMetrics(null)],
      ]),
    });
    expect(counts).toEqual(
      new Map([
        [current.id, 1],
        [previous.id, 4],
        [unseen.id, 0],
      ]),
    );
    expect(vi.mocked(errors.countErrorGroupsByRelease).mock.lastCall?.[0].releases).toEqual([
      { projectId: "web", version: "2.3.1", since: "2026-09-28T10:00:00.000Z" },
      { projectId: "web", version: "2.3.0", since: "2026-09-20T10:00:00.000Z" },
    ]);
  });
});
