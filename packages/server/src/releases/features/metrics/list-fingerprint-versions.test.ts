import { describe, expect, it } from "bun:test";

import { createTestTelemetryContext } from "../../../platform/clickhouse/libs/testing";
import { listFingerprintVersions } from "./list-fingerprint-versions";

describe("listFingerprintVersions", () => {
  it("should list when the error group was seen in each version", async () => {
    const { context, reads } = createTestTelemetryContext(() => [
      {
        version: "2.0.0",
        first_seen: "2026-09-20T10:00:00.000000Z",
        last_seen: "2026-09-21T10:00:00.000000Z",
      },
    ]);

    expect(await listFingerprintVersions({ context, projectId: "web", fingerprint: "f1" })).toEqual(
      [
        {
          version: "2.0.0",
          firstSeenAt: "2026-09-20T10:00:00.000000Z",
          lastSeenAt: "2026-09-21T10:00:00.000000Z",
        },
      ],
    );
    expect(reads[0]?.parameters).toMatchObject({ projectId: "web", fingerprint: "f1" });
  });
});
