import { describe, expect, it } from "vite-plus/test";

import { pickWorstStatus } from "./pick-worst-status";

describe("pickWorstStatus", () => {
  it.each([
    { statuses: ["healthy", "regressed", "degraded"], expected: "regressed" },
    { statuses: ["pending", "healthy"], expected: "healthy" },
    { statuses: [], expected: "pending" },
  ] as const)("should pick $expected out of $statuses", ({ statuses, expected }) => {
    expect(pickWorstStatus([...statuses])).toBe(expected);
  });
});
