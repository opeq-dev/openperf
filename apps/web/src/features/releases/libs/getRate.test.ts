import { describe, expect, it } from "bun:test";

import { getRate } from "./getRate";

describe("getRate", () => {
  it("should read the rate of a release with traffic", () => {
    expect(getRate({ transactions: 120, errorsPerK: 2.5, failureRate: 0.01 }, "errorsPerK")).toBe(
      2.5,
    );
  });

  it("should leave the rate empty for a release without traffic", () => {
    expect(getRate({ transactions: 0, errorsPerK: 0, failureRate: 0 }, "failureRate")).toBeNull();
  });
});
