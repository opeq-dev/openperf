import { describe, expect, it } from "bun:test";

import { createTestTelemetryContext } from "../../../platform/clickhouse/libs/testing";
import { getReleaseKey } from "./get-release-key";
import { listReleaseFirstSeen } from "./list-release-first-seen";

describe("listReleaseFirstSeen", () => {
  it("should skip the query without releases", async () => {
    const { context, reads } = createTestTelemetryContext(() => []);

    expect(await listReleaseFirstSeen({ context, refs: [] })).toEqual(new Map());
    expect(reads).toEqual([]);
  });

  it("should key the first sighting of each release by project and version", async () => {
    const { context } = createTestTelemetryContext(() => [
      { project_id: "web", version: "2.0.0", first_seen: "2026-09-20T10:00:00.000000Z" },
    ]);

    expect(
      await listReleaseFirstSeen({
        context,
        refs: [
          { projectId: "web", version: "2.0.0" },
          { projectId: "web", version: "3.0.0" },
        ],
      }),
    ).toEqual(
      new Map([
        [
          getReleaseKey({ projectId: "web", version: "2.0.0" }),
          { firstSeenAt: "2026-09-20T10:00:00.000000Z" },
        ],
      ]),
    );
  });
});
