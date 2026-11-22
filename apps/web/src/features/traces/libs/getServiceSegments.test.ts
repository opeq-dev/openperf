import { describe, expect, it } from "vite-plus/test";

import { createSpanFixture } from "./createSpanFixture";
import { getServiceSegments } from "./getServiceSegments";

const at = (ms: number) => new Date(Date.parse("2026-09-25T00:00:00.000Z") + ms).toISOString();

describe("getServiceSegments", () => {
  it("should split the root time around calls into other services in time order", () => {
    expect(
      getServiceSegments([
        createSpanFixture({ spanId: "root", serviceName: "web", endTime: at(1000) }),
        createSpanFixture({
          spanId: "call",
          parentSpanId: "root",
          isRoot: false,
          serviceName: "api",
          startTime: at(200),
          endTime: at(700),
        }),
        createSpanFixture({
          spanId: "query",
          parentSpanId: "call",
          isRoot: false,
          serviceName: "clickhouse",
          startTime: at(300),
          endTime: at(600),
        }),
      ]).map((segment) => [segment.service, segment.duration]),
    ).toEqual([
      ["web", 200],
      ["api", 500],
      ["web", 300],
    ]);
  });

  it("should return one segment when the trace stays in one service", () => {
    expect(
      getServiceSegments([createSpanFixture({ spanId: "root" })]).map(
        (segment) => segment.duration,
      ),
    ).toEqual([1000]);
  });

  it("should return no segments without spans", () => {
    expect(getServiceSegments([])).toEqual([]);
  });
});
