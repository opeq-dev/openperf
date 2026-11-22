import { describe, expect, it } from "vite-plus/test";

import { generateErrors } from "./generate-errors";
import { generateLogs } from "./generate-logs";
import { buildSeedFixture } from "./testing";
import type { TrafficSample } from "./types";

const sampleOf = (index: number): TrafficSample => ({
  traceId: `trace-${index}`,
  rootSpanId: `span-${index}`,
  transaction: "GET /api/products",
  serviceName: "api",
  environment: "production",
  platform: "server",
  user: { id: `user-${index}`, name: "Demo User", email: "demo@shop.dev" },
  timestamp: new Date(Date.parse("2026-09-11T10:00:00") + index * 1000).toISOString(),
  urlPath: "/api/products",
  httpRoute: "/api/products",
  requestId: `request-${index}`,
  ok: index % 4 !== 0,
  durationMs: 42,
  status: index % 4 === 0 ? 500 : 200,
});

describe("generateLogs", () => {
  it("should write a completion line per server transaction and a line per failed request", () => {
    const { scenario, window, hours } = buildSeedFixture({ seed: 11, days: 1 });
    const samples = Array.from({ length: 10 }, (_, index) => sampleOf(index));
    const failures = generateErrors({ scenario, window, hours, volume: 1, samples }).filter(
      (occurrence) => occurrence.sample !== null,
    );
    const logs = generateLogs({ scenario, hours, volume: 1, samples, failures, platform: "all" });
    expect(logs.filter((log) => log.body.startsWith("GET /api/products"))).toHaveLength(10);
    expect(
      failures.filter(
        (failure) =>
          !logs.some(
            (log) =>
              log.severity === "error" &&
              log.traceId === failure.sample?.traceId &&
              log.spanId === failure.sample.rootSpanId,
          ),
      ),
    ).toEqual([]);
  });

  it("should skip worker lines when the platform is browser", () => {
    const { scenario, hours } = buildSeedFixture({ seed: 17, days: 1, platform: "browser" });
    expect(
      generateLogs({ scenario, hours, volume: 1, samples: [], failures: [], platform: "browser" }),
    ).toHaveLength(0);
  });
});
