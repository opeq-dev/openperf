import { describe, expect, it } from "vite-plus/test";

import { getErrorOffset } from "./getErrorOffset";
import type { ReplayMark } from "./types";

const replay = { projectId: "web", startedAt: "2026-11-22T10:00:00.000Z" };

const request = (offsetMs: number, traceId: string): ReplayMark => ({
  id: offsetMs,
  kind: "request",
  label: "POST /orders",
  level: "info",
  offsetMs,
  request: {
    durationMs: 100,
    host: "api.shop.test",
    method: "POST",
    path: "/orders",
    spanId: null,
    status: 500,
    traceId,
  },
});

describe("getErrorOffset", () => {
  it("should place a browser error by its own time", () => {
    expect(
      getErrorOffset({
        error: { projectId: "web", timestamp: "2026-11-22T10:00:07.000Z", traceId: "t1" },
        marks: [request(2000, "t1")],
        replay,
      }),
    ).toBe(7000);
  });

  it("should place a backend error at the nearest request of its trace when clocks differ", () => {
    expect(
      getErrorOffset({
        error: { projectId: "api", timestamp: "2026-11-22T10:00:31.000Z", traceId: "t1" },
        marks: [request(2000, "t1"), request(9000, "t2"), request(24_000, "t1")],
        replay,
      }),
    ).toBe(24_000);
  });

  it("should fall back to the server time when the recording has no request of that trace", () => {
    expect(
      getErrorOffset({
        error: { projectId: "api", timestamp: "2026-11-22T09:59:58.000Z", traceId: "t9" },
        marks: [request(2000, "t1")],
        replay,
      }),
    ).toBe(0);
  });
});
