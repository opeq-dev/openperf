import { describe, expect, it } from "vite-plus/test";

import { createReadStub } from "../../libs/testing";
import { readQueryList } from "./read-query-list";

describe("readQueryList", () => {
  it("should search statements literally", async () => {
    const stub = createReadStub();
    await readQueryList({
      projectIds: ["p1"],
      query: {
        statement: "select * from user_events",
        sort: "timeSpent",
        order: "desc",
        limit: 50,
        offset: 0,
      },
      read: stub.read,
      windowMinutes: 60,
    });
    expect(stub.reads.map((read) => read.parameters?.search)).toContain(
      "%select * from user\\_events%",
    );
  });
});
