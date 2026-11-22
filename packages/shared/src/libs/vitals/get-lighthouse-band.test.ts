import { describe, expect, it } from "vite-plus/test";

import { getLighthouseBand } from "./get-lighthouse-band";

describe("getLighthouseBand", () => {
  it.each([
    { score: 90, band: "good" },
    { score: 89, band: "needsImprovement" },
    { score: 50, band: "needsImprovement" },
    { score: 49, band: "poor" },
  ])("should place a score of $score in $band", ({ score, band }) => {
    expect(getLighthouseBand(score)).toBe(band);
  });
});
