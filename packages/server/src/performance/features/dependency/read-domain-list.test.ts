import { describe, expect, it } from "bun:test";

import { createReadStub } from "../../libs/testing";
import { readDomainList } from "./read-domain-list";

describe("readDomainList", () => {
  it("should search domains literally", async () => {
    const stub = createReadStub();
    await readDomainList({
      projectIds: ["p1"],
      query: { domain: "api_v2", sort: "timeSpent", order: "desc", limit: 50, offset: 0 },
      read: stub.read,
      windowMinutes: 60,
    });
    expect(stub.reads.map((read) => read.parameters?.search)).toContain("%api\\_v2%");
  });

  it("should read each domain with its status rates and call stats", async () => {
    const stub = createReadStub(() => [
      { server_address: "api.stripe.com", total: "30", status_5xx_rate: 0.1, total_groups: "4" },
    ]);
    const list = await readDomainList({
      projectIds: ["p1"],
      query: {
        transaction: "POST /checkout",
        transactionOp: "http.server",
        transactionPlatform: "server",
        sort: "timeSpent",
        order: "desc",
        limit: 50,
        offset: 0,
      },
      read: stub.read,
      windowMinutes: 60,
    });
    expect(list).toEqual({
      data: [
        expect.objectContaining({
          serverAddress: "api.stripe.com",
          status5xxRate: 0.1,
          count: 30,
          perMinute: 0.5,
        }),
      ],
      total: 4,
    });
    expect(stub.reads[0]?.parameters).toMatchObject({
      scopeTransaction: "POST /checkout",
      scopeOp: "http.server",
      scopePlatform: "server",
    });
  });
});
