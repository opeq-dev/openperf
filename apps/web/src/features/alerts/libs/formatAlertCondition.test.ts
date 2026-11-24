import { describe, expect, it } from "bun:test";

import { setupI18n } from "@lingui/core";

import { formatAlertCondition } from "./formatAlertCondition";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

describe("formatAlertCondition", () => {
  it.each([
    {
      kind: "new_issue",
      comparison: null,
      threshold: null,
      windowMinutes: null,
      expected: "New errors",
    },
    {
      kind: "regression",
      comparison: null,
      threshold: null,
      windowMinutes: null,
      expected: "Regressions",
    },
    {
      kind: "error_count",
      comparison: "above",
      threshold: 100,
      windowMinutes: 5,
      expected: "Error count above 100 in 5 min",
    },
    {
      kind: "error_count",
      comparison: "below",
      threshold: 100,
      windowMinutes: 90,
      expected: "Error count below 100 in 90 min",
    },
    {
      kind: "failure_rate",
      comparison: "below",
      threshold: 2.5,
      windowMinutes: 60,
      expected: "Failure rate below 2.5% in 1 hr",
    },
    {
      kind: "failure_rate",
      comparison: "above",
      threshold: 10,
      windowMinutes: 120,
      expected: "Failure rate above 10% in 2 hr",
    },
    {
      kind: "p95_latency",
      comparison: "below",
      threshold: 120.5,
      windowMinutes: 5,
      expected: "P95 latency below 120.5 ms in 5 min",
    },
    {
      kind: "issue_spike",
      comparison: null,
      threshold: 1,
      windowMinutes: 10,
      expected: "≥ 1 event of a single error in 10 min",
    },
    {
      kind: "p95_latency",
      comparison: "above",
      threshold: 800,
      windowMinutes: 15,
      expected: "P95 latency above 800 ms in 15 min",
    },
    {
      kind: "issue_spike",
      comparison: null,
      threshold: 50,
      windowMinutes: 10,
      expected: "≥ 50 events of a single error in 10 min",
    },
  ] as const)("should describe $kind as $expected", ({ expected, ...condition }) => {
    expect(formatAlertCondition({ condition, i18n })).toBe(expected);
  });
});
