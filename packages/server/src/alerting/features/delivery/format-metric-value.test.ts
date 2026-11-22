import { describe, expect, it } from "vite-plus/test";

import { formatMetricValue } from "./format-metric-value";

describe("formatMetricValue", () => {
  it.each([
    { kind: "failure_rate", value: 12.3456, expected: "12.35%" },
    { kind: "failure_rate", value: 5, expected: "5%" },
    { kind: "p95_latency", value: 412.6, expected: "413 ms" },
    { kind: "error_count", value: 41.5, expected: "42" },
    { kind: null, value: 3.2, expected: "3" },
  ] as const)("should show a $kind of $value as $expected", ({ kind, value, expected }) => {
    expect(formatMetricValue(kind, value)).toBe(expected);
  });
});
