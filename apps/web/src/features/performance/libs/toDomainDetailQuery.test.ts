import { describe, expect, it } from "bun:test";

import { toDomainDetailQuery } from "./toDomainDetailQuery";

describe("toDomainDetailQuery", () => {
  it("should keep only the parameters that identify a domain", () => {
    const detail = {
      from: "2026-11-01T00:00:00.000Z",
      to: "2026-11-02T00:00:00.000Z",
      address: "api.stripe.com",
      projectIds: ["p1"],
      environment: ["production"],
    };

    expect(toDomainDetailQuery({ ...detail, buckets: 30 })).toEqual(detail);
  });
});
