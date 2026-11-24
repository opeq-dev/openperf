import { describe, expect, it } from "bun:test";

import { readHttpError } from "../../../testing";
import { normalizeAlertCondition } from "./normalize-alert-condition";

describe("normalizeAlertCondition", () => {
  it("should drop the threshold and window of issue alerts", () => {
    expect(
      normalizeAlertCondition({
        kind: "new_issue",
        comparison: "above",
        threshold: 5,
        windowMinutes: 5,
      }),
    ).toEqual({ kind: "new_issue", comparison: null, threshold: null, windowMinutes: null });
  });

  it("should default a metric comparison to above", () => {
    expect(
      normalizeAlertCondition({
        kind: "error_count",
        comparison: null,
        threshold: 10,
        windowMinutes: 5,
      }),
    ).toEqual({ kind: "error_count", comparison: "above", threshold: 10, windowMinutes: 5 });
  });

  it("should drop the comparison of a spike alert", () => {
    expect(
      normalizeAlertCondition({
        kind: "issue_spike",
        comparison: "above",
        threshold: 3,
        windowMinutes: 60,
      }),
    ).toEqual({ kind: "issue_spike", comparison: null, threshold: 3, windowMinutes: 60 });
  });

  it.each([
    { kind: "p95_latency", threshold: null, code: "ALERT_RULE_THRESHOLD_REQUIRED" },
    { kind: "failure_rate", threshold: 120, code: "ALERT_RULE_FAILURE_RATE_INVALID" },
    { kind: "issue_spike", threshold: 2.5, code: "ALERT_RULE_SPIKE_THRESHOLD_INVALID" },
  ] as const)(
    "should reject a $kind threshold of $threshold with $code",
    async ({ kind, threshold, code }) => {
      expect(
        await readHttpError(() =>
          normalizeAlertCondition({ kind, comparison: "above", threshold, windowMinutes: 5 }),
        ),
      ).toMatchObject({ status: 400, response: { code } });
    },
  );
});
