import { setupI18n } from "@lingui/core";
import { describe, expect, it } from "vite-plus/test";

import { formatMetricText } from "./formatMetricText";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

describe("formatMetricText", () => {
  it("should attach the percent sign to the number", () => {
    expect(formatMetricText({ i18n, unit: "percent", value: 0.008 })).toBe("0.8%");
  });
});
