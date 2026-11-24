import { describe, expect, it } from "bun:test";

import { toQueryDetailQuery } from "./toQueryDetailQuery";

describe("toQueryDetailQuery", () => {
  it("should keep only the parameters that identify a query", () => {
    const detail = {
      from: "2026-11-01T00:00:00.000Z",
      to: "2026-11-02T00:00:00.000Z",
      description: "SELECT * FROM users WHERE id = ?",
      dbSystem: "postgresql",
      projectIds: ["p1"],
      environment: ["production"],
    };

    expect(toQueryDetailQuery({ ...detail, buckets: 30 })).toEqual(detail);
  });
});
