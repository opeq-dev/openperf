import { describe, expect, it } from "vite-plus/test";

import { buildRampRates } from "./build-ramp-rates";

describe("buildRampRates", () => {
  it("should double the rate until it passes the maximum", () => {
    expect(buildRampRates({ rate: 50, maxRate: 500 })).toEqual([50, 100, 200, 400]);
  });

  it("should include the maximum when a step lands on it", () => {
    expect(buildRampRates({ rate: 100, maxRate: 400 })).toEqual([100, 200, 400]);
  });
});
