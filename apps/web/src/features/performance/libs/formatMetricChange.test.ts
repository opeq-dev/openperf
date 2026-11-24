import { describe, expect, it } from "bun:test";

import { setupI18n } from "@lingui/core";

import { formatMetricChange } from "./formatMetricChange";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

describe("formatMetricChange", () => {
  it.each([
    { unit: "duration", value: 412, previous: 349, expected: "▲ 63 ms" },
    { unit: "rate", value: 0.35, previous: 0.41, expected: "▼ 0.06 rpm" },
    { unit: "count", value: 64, previous: 58, expected: "▲ 6" },
    { unit: "percent", value: 0.0084, previous: 0.0053, expected: "▲ 0.31 pp" },
    { unit: "percent", value: 0.42, previous: 0.3, expected: "▲ 12 pp" },
    { unit: "percent", value: 0.045, previous: 0.02, expected: "▲ 2.5 pp" },
    { unit: "score", value: 72.4, previous: 60, expected: "▲ 12 pts" },
    { unit: "apdex", value: 0.91, previous: 0.94, expected: "▼ 0.03" },
    { unit: "rate", value: 1001, previous: 1000, expected: "≈ no change" },
    { unit: "percent", value: 0.0081, previous: 0.0078, expected: "≈ no change" },
    { unit: "apdex", value: 0.504, previous: 0.5, expected: "≈ no change" },
    { unit: "rate", value: 12, previous: 0, expected: "▲ 12 rpm" },
  ] as const)(
    "should show $expected for a $unit change from $previous to $value",
    ({ expected, ...params }) => {
      expect(formatMetricChange({ i18n, ...params })).toBe(expected);
    },
  );

  it.each([
    { value: 412, previous: null },
    { value: null, previous: 412 },
  ])("should skip the change from $previous to $value", (params) => {
    expect(formatMetricChange({ i18n, unit: "duration", ...params })).toBeNull();
  });
});
