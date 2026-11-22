import { errorEvent, logEvent, span } from "@openperf/server/otlp";
import { describe, expect, it } from "vite-plus/test";

import type { SeedPlatform } from "../constants";
import { listTelemetryViolations } from "../list-telemetry-violations";
import { normalizeSeedFixture } from "../testing";

const normalizeFixture = (seed: number, platform: SeedPlatform) =>
  normalizeSeedFixture({ seed, days: 1, platform, volume: 0.5 });

const cases = [1, 2, 3].flatMap((seed) =>
  (["all", "server", "browser"] as const).map((platform) => ({ seed, platform })),
);

describe("normalizeBatch", () => {
  it.each(cases)(
    "should keep every link between records for seed $seed on $platform",
    ({ seed, platform }) => {
      const batch = normalizeFixture(seed, platform);
      expect(batch.spans.length).toBeGreaterThan(0);
      expect(batch.rejected).toBe(0);
      expect(listTelemetryViolations(batch)).toEqual([]);
    },
  );

  it.each(cases)(
    "should produce records the product models accept for seed $seed on $platform",
    ({ seed, platform }) => {
      const batch = normalizeFixture(seed, platform);
      const projectId = "project";
      expect(
        [
          ...batch.spans.map((item) => span.safeParse({ ...item, projectId })),
          ...batch.errors.map((item) => errorEvent.safeParse({ ...item, projectId })),
          ...batch.logs.map((item) => logEvent.safeParse({ ...item, projectId })),
        ].filter((result) => !result.success),
      ).toEqual([]);
    },
  );

  it("should produce identical records for identical seeds", () => {
    expect(normalizeFixture(7, "all")).toEqual(normalizeFixture(7, "all"));
  });

  it("should raise errors from both failed spans and captured exceptions", () => {
    const batch = normalizeFixture(1, "all");
    expect(batch.errors.some((error) => error.platform === "server" && error.traceId)).toBe(true);
    expect(
      batch.errors.some((error) => error.platform === "browser" && error.breadcrumbs.length > 0),
    ).toBe(true);
  });
});
