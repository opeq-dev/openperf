import { describe, expect, it } from "vite-plus/test";

import { toReleaseRates } from "./to-release-rates";

describe("toReleaseRates", () => {
  it("should normalize failures and errors by transactions", () => {
    expect(toReleaseRates({ transactions: 2000, failed: 40, errors: 10, newIssues: 1 })).toEqual({
      transactions: 2000,
      errors: 10,
      failureRate: 0.02,
      errorsPerK: 5,
      newIssues: 1,
    });
  });

  it("should report zero rates when there is no traffic", () => {
    expect(toReleaseRates({ transactions: 0, failed: 0, errors: 3, newIssues: 0 })).toMatchObject({
      failureRate: 0,
      errorsPerK: 0,
    });
  });
});
