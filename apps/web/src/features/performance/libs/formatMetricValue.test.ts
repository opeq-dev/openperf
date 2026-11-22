import { setupI18n } from "@lingui/core";
import { describe, expect, it } from "vite-plus/test";

import { formatMetricValue } from "./formatMetricValue";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

describe("formatMetricValue", () => {
  it("should keep two decimals for a throughput under ten per minute", () => {
    expect(formatMetricValue({ i18n, unit: "rate", value: 0.564 })).toEqual({
      amount: "0.56",
      unit: "rpm",
    });
  });

  it("should round a larger throughput to whole requests", () => {
    expect(formatMetricValue({ i18n, unit: "rate", value: 1284.4 }).amount).toBe("1,284");
  });

  it("should caption a score with its scale instead of a unit", () => {
    expect(formatMetricValue({ i18n, unit: "score", value: 66.4 })).toEqual({
      amount: "66",
      unit: "",
      caption: "/ 100",
    });
  });

  it("should split the unit off a duration", () => {
    expect(formatMetricValue({ i18n, unit: "duration", value: 412 })).toEqual({
      amount: "412",
      unit: "ms",
    });
  });
});
