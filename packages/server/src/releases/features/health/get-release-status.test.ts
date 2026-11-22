import { describe, expect, it } from "vite-plus/test";

import { getReleaseStatus } from "./get-release-status";

interface BuildRatesParams {
  errorsPerK: number;
  failureRate: number;
  newIssues?: number;
  transactions?: number;
}

const buildRates = ({
  failureRate,
  errorsPerK,
  transactions = 1000,
  newIssues = 0,
}: BuildRatesParams) => ({
  transactions,
  errors: Math.round(errorsPerK),
  failureRate,
  errorsPerK,
  newIssues,
});

describe("getReleaseStatus", () => {
  it.each([
    {
      name: "wait for traffic before judging a release",
      current: buildRates({ failureRate: 0.5, errorsPerK: 50, transactions: 20 }),
      previous: buildRates({ failureRate: 0.01, errorsPerK: 1 }),
      expected: "pending",
    },
    {
      name: "flag a sharp growth of the failure rate",
      current: buildRates({ failureRate: 0.021, errorsPerK: 5 }),
      previous: buildRates({ failureRate: 0.008, errorsPerK: 5 }),
      expected: "regressed",
    },
    {
      name: "ignore a large relative jump that is tiny in absolute terms",
      current: buildRates({ failureRate: 0.002, errorsPerK: 0.2 }),
      previous: buildRates({ failureRate: 0.001, errorsPerK: 0.1 }),
      expected: "healthy",
    },
    {
      name: "mark a moderate growth as degraded",
      current: buildRates({ failureRate: 0.01, errorsPerK: 12 }),
      previous: buildRates({ failureRate: 0.01, errorsPerK: 9 }),
      expected: "degraded",
    },
    {
      name: "mark new issues as degraded",
      current: buildRates({ failureRate: 0.01, errorsPerK: 5, newIssues: 2 }),
      previous: buildRates({ failureRate: 0.01, errorsPerK: 5 }),
      expected: "degraded",
    },
    {
      name: "treat the first version of a project as healthy",
      current: buildRates({ failureRate: 0.05, errorsPerK: 20 }),
      previous: null,
      expected: "healthy",
    },
  ])("should $name", ({ current, previous, expected }) => {
    expect(getReleaseStatus({ current, previous })).toBe(expected);
  });
});
