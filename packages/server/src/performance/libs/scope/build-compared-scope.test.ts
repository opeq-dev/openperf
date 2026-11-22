import { describe, expect, it } from "vite-plus/test";

import { createCache } from "../../../platform/cache";
import { ReadCache } from "../../../platform/clickhouse";
import { createReadStub } from "../testing";
import { buildComparedScope } from "./build-compared-scope";

describe("buildComparedScope", () => {
  it("should compare against the window of equal length that ends where the current one starts", async () => {
    const stub = createReadStub();
    const scope = buildComparedScope({
      cache: new ReadCache({
        cache: createCache({ namespace: "test" }),
        clickhouse: { read: stub.read },
        now: () => new Date("2026-10-02T00:00:00.000Z"),
      }),
      projectIds: ["p1"],
      query: { from: "2026-10-01T06:00:00.000Z", to: "2026-10-01T12:00:00.000Z", buckets: 6 },
    });
    await scope.previous.read("SELECT 1");
    expect(scope.previous).toMatchObject({
      from: "2026-10-01T00:00:00.000Z",
      to: "2026-10-01T06:00:00.000Z",
      windowMinutes: scope.windowMinutes,
      bucketSeconds: scope.bucketSeconds,
    });
    expect(stub.reads[0]?.parameters).toMatchObject({
      from: "2026-10-01T00:00:00.000Z",
      to: "2026-10-01T06:00:00.000Z",
    });
  });
});
