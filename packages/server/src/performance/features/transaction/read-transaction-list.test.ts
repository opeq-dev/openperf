import { describe, expect, it } from "vite-plus/test";

import { createReadStub } from "../../libs/testing";
import { readTransactionList } from "./read-transaction-list";

describe("readTransactionList", () => {
  it("should search transaction names literally", async () => {
    const stub = createReadStub();
    await readTransactionList({
      projectIds: ["p1"],
      query: {
        transaction: "GET /user_profile",
        sort: "count",
        order: "desc",
        limit: 50,
        offset: 0,
      },
      read: stub.read,
      windowMinutes: 60,
    });
    expect(stub.reads.map((read) => read.parameters?.search)).toContain("%GET /user\\_profile%");
  });
});
