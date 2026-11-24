import { describe, expect, it } from "bun:test";

import { buildTransactionScope } from "./build-transaction-scope";

describe("buildTransactionScope", () => {
  it("should scope by the transaction name alone when its platform and op are unknown", () => {
    expect(
      buildTransactionScope({ name: "GET /", op: undefined, platform: undefined }).parameters,
    ).toEqual({
      scopeTransaction: "GET /",
    });
  });
});
