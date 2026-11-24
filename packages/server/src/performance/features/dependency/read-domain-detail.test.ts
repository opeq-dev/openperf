import { describe, expect, it } from "bun:test";

import type { Row } from "../../../platform/clickhouse";
import { createReadStub } from "../../libs/testing";
import { readDomainDetail } from "./read-domain-detail";

const readDetail = (answer: (sql: string) => Row[]) =>
  readDomainDetail({
    read: createReadStub(answer).read,
    projectIds: ["p1"],
    query: { address: "api.stripe.com" },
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

describe("readDomainDetail", () => {
  it("should combine the status rates with the summary", async () => {
    const detail = await readDetail((sql) =>
      sql.includes("status_4xx_rate") && !sql.includes("GROUP BY")
        ? [{ total: "10", status_4xx_rate: 0.2, status_5xx_rate: 0.1 }]
        : [],
    );
    expect(detail?.summary).toMatchObject({ count: 10, status4xxRate: 0.2, status5xxRate: 0.1 });
  });

  it("should list the endpoints called on the domain", async () => {
    const detail = await readDetail((sql) => {
      if (sql.includes("GROUP BY description")) {
        return [{ description: "POST /v1/charges", total: "20", p95_ms: 120 }];
      }

      return sql.includes("status_4xx_rate") ? [{ total: "20" }] : [];
    });
    expect(detail?.endpoints).toEqual([
      expect.objectContaining({
        description: "POST /v1/charges",
        count: 20,
        perMinute: 2,
        p95: 120,
      }),
    ]);
  });

  it("should return nothing when the domain was not called", async () => {
    expect(await readDetail(() => [])).toBeNull();
  });
});
