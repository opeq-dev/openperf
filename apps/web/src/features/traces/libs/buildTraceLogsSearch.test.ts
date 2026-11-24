import { describe, expect, it } from "bun:test";

import { buildTraceLogsSearch } from "./buildTraceLogsSearch";

describe("buildTraceLogsSearch", () => {
  it("should search the logs of the trace with a second of margin on both sides", () => {
    expect(
      buildTraceLogsSearch({
        traceId: "t1",
        projectIds: ["p1", "p2"],
        startTime: "2026-11-24T10:00:00.000Z",
        endTime: "2026-11-24T10:00:02.500Z",
      }),
    ).toEqual({
      traceId: "t1",
      projectIds: ["p1", "p2"],
      from: "2026-11-24T09:59:59.000Z",
      to: "2026-11-24T10:00:03.500Z",
    });
  });
});
