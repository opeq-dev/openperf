import { describe, expect, it } from "bun:test";

import { toP75Metrics } from "./toP75Metrics";

describe("toP75Metrics", () => {
  it("should keep only the vitals that have a value", () => {
    const values: Record<string, null | number | undefined> = { lcp: 2400, inp: null, cls: 0 };

    expect(toP75Metrics((name) => values[name])).toEqual({ lcp: { p75: 2400 }, cls: { p75: 0 } });
  });
});
