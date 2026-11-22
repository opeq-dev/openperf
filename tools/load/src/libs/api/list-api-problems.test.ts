import { describe, expect, it } from "vite-plus/test";

import type { ApiResult } from "../../types";
import { listApiProblems } from "./list-api-problems";

const buildResult = (overrides: Partial<ApiResult> = {}): ApiResult => ({
  plan: { rate: 20, durationSeconds: 30 },
  endpoints: [
    { name: "errors list", requests: 90, failed: 0, latencyMs: { p50: 4, p95: 9, p99: 12 } },
    { name: "traces list", requests: 70, failed: 0, latencyMs: { p50: 5, p95: 11, p99: 15 } },
  ],
  limited: 0,
  dropped: 0,
  ...overrides,
});

describe("listApiProblems", () => {
  it("should find no problems when every request is answered", () => {
    expect(listApiProblems(buildResult())).toEqual([]);
  });

  it.each([
    [{ limited: 6 }, "6 requests limited"],
    [{ dropped: 4 }, "4 iterations dropped by k6"],
  ])("should report %o", (overrides, problem) => {
    expect(listApiProblems(buildResult(overrides))).toEqual([problem]);
  });

  it("should add up the failures of every endpoint", () => {
    expect(
      listApiProblems(
        buildResult({
          endpoints: [
            {
              name: "errors list",
              requests: 90,
              failed: 2,
              latencyMs: { p50: 4, p95: 9, p99: 12 },
            },
            {
              name: "traces list",
              requests: 70,
              failed: 3,
              latencyMs: { p50: 5, p95: 11, p99: 15 },
            },
          ],
        }),
      ),
    ).toEqual(["5 requests failed"]);
  });
});
