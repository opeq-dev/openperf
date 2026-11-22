import { describe, expect, it } from "vite-plus/test";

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
});
