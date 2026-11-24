import { describe, expect, it } from "bun:test";

import { buildListScope } from "../..";
import { createCache } from "../../../platform/cache";
import { ReadCache } from "../../../platform/clickhouse";
import { createReadStub } from "../testing";

const query = { from: "2026-10-01T06:00:00.000Z", to: "2026-10-01T12:00:00.000Z" };

const build = (projectIds: string[]) => {
  const stub = createReadStub();
  const scope = buildListScope({
    cache: new ReadCache({
      cache: createCache({ namespace: "test" }),
      clickhouse: { read: stub.read },
      now: () => new Date("2026-10-02T00:00:00.000Z"),
    }),
    projectIds,
    query,
  });

  return { scope, stub };
};

describe("buildListScope", () => {
  it("should read the projects over the requested window", async () => {
    const { scope, stub } = build(["p1"]);
    await scope.read("SELECT 1");
    expect(scope).toMatchObject({ projectIds: ["p1"], windowMinutes: 360 });
    expect(stub.reads[0]?.parameters).toMatchObject(query);
  });

  it("should read nothing without projects", async () => {
    const { scope, stub } = build([]);
    expect(await scope.read("SELECT 1")).toEqual([]);
    expect(stub.reads).toEqual([]);
  });
});
