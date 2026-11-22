import { describe, expect, it } from "vite-plus/test";

import { getVitalBand } from "./get-vital-band";

describe("getVitalBand", () => {
  it.each([
    { value: 2500, band: "good" },
    { value: 3000, band: "needsImprovement" },
    { value: 4000, band: "needsImprovement" },
    { value: 4001, band: "poor" },
  ])("should place an lcp of $value in $band", ({ value, band }) => {
    expect(getVitalBand({ name: "lcp", value })).toBe(band);
  });
});
