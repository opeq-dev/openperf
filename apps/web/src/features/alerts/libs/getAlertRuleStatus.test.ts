import { describe, expect, it } from "vite-plus/test";

import { getAlertRuleStatus } from "./getAlertRuleStatus";

describe("getAlertRuleStatus", () => {
  it.each([
    { enabled: false, mutedUntil: null, expected: "disabled" },
    { enabled: true, mutedUntil: "2026-10-02T13:00:00.000Z", expected: "muted" },
    { enabled: true, mutedUntil: "2026-10-02T11:00:00.000Z", expected: "firing" },
  ])(
    "should report $expected when enabled is $enabled and muted until $mutedUntil",
    ({ enabled, mutedUntil, expected }) => {
      expect(
        getAlertRuleStatus({
          rule: { enabled, mutedUntil, phase: "firing" },
          now: Date.parse("2026-10-02T12:00:00.000Z"),
        }),
      ).toBe(expected);
    },
  );
});
