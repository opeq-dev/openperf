import { describe, expect, it } from "bun:test";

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

  it("should read each transaction with its project and count every group", async () => {
    const stub = createReadStub(() => [
      {
        transaction: "GET /",
        platform: "server",
        op: "http.server",
        project_id: "p1",
        total: "120",
        last_seen: "2026-09-13T01:00:00.000Z",
        total_groups: "3",
      },
    ]);
    const list = await readTransactionList({
      projectIds: ["p1"],
      query: { sort: "count", order: "desc", limit: 50, offset: 0 },
      read: stub.read,
      windowMinutes: 60,
    });
    expect(list).toEqual({
      data: [
        expect.objectContaining({
          transaction: "GET /",
          projectId: "p1",
          platform: "server",
          count: 120,
          perMinute: 2,
        }),
      ],
      total: 3,
    });
    expect(stub.reads[0]?.parameters).not.toHaveProperty("search");
  });
});
