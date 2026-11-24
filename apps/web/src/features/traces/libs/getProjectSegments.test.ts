import { describe, expect, it } from "bun:test";

import { createSpanFixture } from "./createSpanFixture";
import { getProjectSegments } from "./getProjectSegments";

const at = (ms: number) => new Date(Date.parse("2026-09-25T00:00:00.000Z") + ms).toISOString();

describe("getProjectSegments", () => {
  it("should split the root time around calls into other projects in time order", () => {
    expect(
      getProjectSegments([
        createSpanFixture({ spanId: "root", projectId: "web", endTime: at(1000) }),
        createSpanFixture({
          spanId: "call",
          parentSpanId: "root",
          isRoot: false,
          projectId: "api",
          startTime: at(200),
          endTime: at(700),
        }),
        createSpanFixture({
          spanId: "query",
          parentSpanId: "call",
          isRoot: false,
          projectId: "billing",
          startTime: at(300),
          endTime: at(600),
        }),
      ]).map((segment) => [segment.projectId, segment.duration]),
    ).toEqual([
      ["web", 200],
      ["api", 500],
      ["web", 300],
    ]);
  });

  it("should start an overlapping call where the previous one ends", () => {
    expect(
      getProjectSegments([
        createSpanFixture({ spanId: "root", projectId: "web", endTime: at(1000) }),
        createSpanFixture({
          spanId: "billing",
          parentSpanId: "root",
          isRoot: false,
          projectId: "billing",
          startTime: at(400),
          endTime: at(800),
        }),
        createSpanFixture({
          spanId: "api",
          parentSpanId: "root",
          isRoot: false,
          projectId: "api",
          startTime: at(200),
          endTime: at(600),
        }),
      ]).map((segment) => [segment.projectId, segment.duration]),
    ).toEqual([
      ["web", 200],
      ["api", 400],
      ["billing", 200],
      ["web", 200],
    ]);
  });

  it("should split a project that reports from the browser and the server", () => {
    expect(
      getProjectSegments([
        createSpanFixture({ spanId: "root", platform: "browser", endTime: at(1000) }),
        createSpanFixture({
          spanId: "call",
          parentSpanId: "root",
          isRoot: false,
          platform: "server",
          startTime: at(100),
          endTime: at(400),
        }),
      ]).map((segment) => [segment.platform, segment.duration]),
    ).toEqual([
      ["browser", 100],
      ["server", 300],
      ["browser", 600],
    ]);
  });

  it("should return one segment when the trace stays in one project", () => {
    expect(
      getProjectSegments([createSpanFixture({ spanId: "root" })]).map(
        (segment) => segment.duration,
      ),
    ).toEqual([1000]);
  });

  it("should return no segments without spans", () => {
    expect(getProjectSegments([])).toEqual([]);
  });
});
