import { describe, expect, it } from "bun:test";

import { createReadStub } from "../../libs/testing";
import { readQueryDetail } from "./read-query-detail";

const readDetail = (answer?: (sql: string) => Record<string, unknown>[]) =>
  readQueryDetail({
    read: createReadStub(answer).read,
    projectIds: ["p1"],
    query: { description: "SELECT * FROM carts WHERE id = ?", dbSystem: "postgresql" },
    from: "2026-09-25T00:00:00.000Z",
    to: "2026-09-26T00:00:00.000Z",
    previous: {
      read: createReadStub().read,
      from: "2026-09-24T00:00:00.000Z",
      to: "2026-09-25T00:00:00.000Z",
      windowMinutes: 10,
    },
    windowMinutes: 10,
    bucketSeconds: 60,
  });

describe("readQueryDetail", () => {
  it("should return the server address and an example query text", async () => {
    expect(
      await readDetail((sql) => {
        if (sql.includes("AS rank")) {
          return [{ bucket: "2026-09-25T12:00:00.000Z" }];
        }
        if (sql.includes("sampleHour0")) {
          return [
            {
              span_id: "s1",
              start_time: "2026-09-25T12:10:00.000Z",
              example_text: "SELECT * FROM carts WHERE id = 1",
            },
          ];
        }
        return sql.includes("any(server_address)")
          ? [{ total: "5", server_address: "db.internal" }]
          : [];
      }),
    ).toMatchObject({
      serverAddress: "db.internal",
      exampleText: "SELECT * FROM carts WHERE id = 1",
      summary: { count: 5 },
    });
  });

  it("should return nothing when the query was not run", async () => {
    expect(await readDetail()).toBeNull();
  });
});
