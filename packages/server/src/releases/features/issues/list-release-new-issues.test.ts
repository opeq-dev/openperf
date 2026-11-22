import { describe, expect, it, vi } from "vite-plus/test";

import * as errors from "../../../errors";
import { createCache } from "../../../platform/cache";
import { ReadCache } from "../../../platform/clickhouse";
import type { ReleaseProjectRow } from "../../types";
import * as metrics from "../metrics";
import { listReleaseNewIssues } from "./list-release-new-issues";

vi.mock("../../../errors", async (importOriginal) => ({
  ...(await importOriginal<typeof errors>()),
  listErrorGroups: vi.fn<typeof errors.listErrorGroups>(() =>
    Promise.resolve({ data: [], total: 0 }),
  ),
}));

vi.mock("../metrics", async (importOriginal) => ({
  ...(await importOriginal<typeof metrics>()),
  listReleaseFirstSeen: vi.fn<typeof metrics.listReleaseFirstSeen>(),
}));

const read = () => Promise.resolve([]);

const context = {
  cache: new ReadCache({
    cache: createCache({ namespace: "test" }),
    clickhouse: { read },
  }),
  clickhouse: { read },
};

const createComponent = (projectId: string, version: string): ReleaseProjectRow => ({
  id: `${projectId}-${version}`,
  releaseId: "release",
  projectId,
  version,
  ref: null,
  createdAt: new Date("2026-09-27T00:00:00.000Z"),
  updatedAt: new Date("2026-09-27T00:00:00.000Z"),
});

const web = createComponent("web", "2.3.1");

const api = createComponent("api", "1.8.0");

const components = [web, api];

const mockFirstSeen = () =>
  vi.mocked(metrics.listReleaseFirstSeen).mockResolvedValueOnce(
    new Map([
      [metrics.getReleaseKey(web), { firstSeenAt: "2026-09-28T10:00:00.000Z" }],
      [metrics.getReleaseKey(api), { firstSeenAt: "2026-09-27T10:00:00.000Z" }],
    ]),
  );

describe("listReleaseNewIssues", () => {
  it("should list groups first seen after each version started, newest first", async () => {
    mockFirstSeen();
    await listReleaseNewIssues({ context, components, limit: 20, offset: 40 });
    expect(vi.mocked(errors.listErrorGroups).mock.lastCall?.[0]).toMatchObject({
      projectIds: ["web", "api"],
      filter: {
        from: "2026-09-27T10:00:00.000Z",
        release: [
          { projectId: "web", version: "2.3.1" },
          { projectId: "api", version: "1.8.0" },
        ],
        since: new Map([
          ["web", "2026-09-28T10:00:00.000Z"],
          ["api", "2026-09-27T10:00:00.000Z"],
        ]),
        sort: "firstSeen",
        limit: 20,
        offset: 40,
      },
    });
  });

  it("should list nothing when no version of the release was seen", async () => {
    vi.mocked(metrics.listReleaseFirstSeen).mockResolvedValueOnce(new Map());
    vi.mocked(errors.listErrorGroups).mockClear();
    expect(await listReleaseNewIssues({ context, components, limit: 20, offset: 0 })).toEqual({
      data: [],
      total: 0,
    });
    expect(errors.listErrorGroups).not.toHaveBeenCalled();
  });
});
