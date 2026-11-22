import { describe, expect, it } from "vite-plus/test";

import { healthRules } from "./constants";
import { getHealth } from "./get-health";

describe("getHealth", () => {
  it.each([
    { value: 412, previous: 349, expected: "degraded" },
    { value: 900, previous: 349, expected: "critical" },
    { value: 300, previous: 349, expected: "improved" },
    { value: 355, previous: 349, expected: "normal" },
    { value: 355, previous: null, expected: "normal" },
  ])("should rate a latency of $value ms after $previous ms as $expected", (params) => {
    expect(getHealth({ rule: healthRules.latency, ...params })).toBe(params.expected);
  });

  it("should rate a failure rate past the alert threshold as critical even when it improved", () => {
    expect(getHealth({ rule: healthRules.failureRate, value: 0.02, previous: 0.04 })).toBe(
      "critical",
    );
  });

  it("should ignore relative changes of a failure rate below its floor", () => {
    expect(getHealth({ rule: healthRules.failureRate, value: 0.0004, previous: 0.0001 })).toBe(
      "normal",
    );
  });

  it("should rate failures that appear after a clean range as critical", () => {
    expect(getHealth({ rule: healthRules.failureRate, value: 0.009, previous: 0 })).toBe(
      "critical",
    );
  });

  it("should rate a failure rate that fell to zero as improved", () => {
    expect(getHealth({ rule: healthRules.failureRate, value: 0, previous: 0.008 })).toBe(
      "improved",
    );
  });

  it("should keep a metric that stayed at zero normal", () => {
    expect(getHealth({ rule: healthRules.latency, value: 0, previous: 0 })).toBe("normal");
  });

  it("should rate a falling apdex as degraded", () => {
    expect(getHealth({ rule: healthRules.apdex, value: 0.89, previous: 0.95 })).toBe("degraded");
  });

  it("should keep throughput normal whatever the change", () => {
    expect(getHealth({ rule: healthRules.throughput, value: 10, previous: 100 })).toBe("normal");
  });
});
