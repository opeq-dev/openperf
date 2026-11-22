import { ATTR_SERVICE_VERSION } from "@openperf/shared/attributes";
import { describe, expect, it } from "vite-plus/test";

import { buildTelemetrySample } from "./build-telemetry-sample";
import { normalizeBatch } from "./ingest";
import { listTelemetryViolations } from "./list-telemetry-violations";
import { mapSeedProjects } from "./testing";

const at = new Date("2026-10-01T12:00:00.000Z");

const normalizeSample = (params: Parameters<typeof buildTelemetrySample>[0]) => {
  const sample = buildTelemetrySample({ at, ...params });
  return {
    traceId: sample.traceId,
    batch: normalizeBatch({
      draft: sample.draft,
      projects: mapSeedProjects(params.projectId),
      nowMs: at.getTime(),
    }),
  };
};

describe("buildTelemetrySample", () => {
  it("should build the same telemetry for the same project and moment", () => {
    expect(normalizeSample({ projectId: "a" })).toEqual(normalizeSample({ projectId: "a" }));
  });

  it("should give every project its own trace", () => {
    expect(normalizeSample({ projectId: "a" }).traceId).not.toBe(
      normalizeSample({ projectId: "b" }).traceId,
    );
  });

  it("should raise exactly one error on a production trace without breaking links", () => {
    const { batch, traceId } = normalizeSample({ projectId: "a" });
    expect(batch.errors).toHaveLength(1);
    expect(batch.errors[0]).toMatchObject({ traceId, environment: "production", handled: false });
    expect(new Set(batch.spans.map((span) => span.environment))).toEqual(new Set(["production"]));
    expect(listTelemetryViolations(batch)).toEqual([]);
  });

  it("should apply the version, stack and handling overrides", () => {
    const { batch } = normalizeSample({
      projectId: "a",
      version: "web-2.0.0",
      error: { stack: null, handled: true, message: "cart is empty" },
    });
    expect(batch.errors).toMatchObject([{ stack: null, handled: true, message: "cart is empty" }]);
    expect(batch.errors[0]?.resourceAttributes[ATTR_SERVICE_VERSION]).toBe("web-2.0.0");
    expect(listTelemetryViolations(batch)).toEqual([]);
  });
});
