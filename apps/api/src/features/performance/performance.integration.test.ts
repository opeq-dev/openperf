import { afterAll, describe, expect, it } from "bun:test";

import { createTestClickhouse, createTestDatabase } from "@openperf/server/testing";

import {
  createTestApp,
  createTestTenant,
  seedTestTelemetry,
  TEST_API_CLICKHOUSE_DATABASE,
  TEST_API_DATABASE_URL,
} from "../../testing";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);
const clickhouse = createTestClickhouse(TEST_API_CLICKHOUSE_DATABASE);

afterAll(async () => {
  await app.close();
  await Promise.all([client.close(), clickhouse.close()]);
});

const owner = await createTestTenant(app);
await seedTestTelemetry({ clickhouse, database, projectId: owner.projectId });

const window = {
  from: new Date(Date.now() - 2 * 60 * 60_000).toISOString(),
  to: new Date(Date.now() + 60_000).toISOString(),
};

const get = (path: string, query: Record<string, string> = {}) =>
  owner.request({
    url: `/api/v1/performance/${path}?${new URLSearchParams({ ...window, ...query }).toString()}`,
  });

type Item = Record<string, string>;

describe("performance api", () => {
  it.each([
    {
      path: "backend/overview",
      expected: { latency: expect.objectContaining({ value: expect.any(Number) }) },
    },
    { path: "frontend/overview", expected: { score: expect.objectContaining({ value: null }) } },
  ])("should summarize the organization's telemetry on $path", async ({ path, expected }) => {
    const response = await get(path);

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject(expected);
  });

  it.each([
    {
      list: "transactions",
      detail: "transaction",
      toQuery: (item: Item) => ({ name: item.transaction ?? "", op: item.op ?? "" }),
    },
    {
      list: "queries",
      detail: "query",
      toQuery: (item: Item) => ({
        description: item.description ?? "",
        dbSystem: item.dbSystem ?? "",
      }),
    },
    {
      list: "domains",
      detail: "domain",
      toQuery: (item: Item) => ({ address: item.serverAddress ?? "" }),
    },
  ])("should open the first of the $list it lists", async ({ list, detail, toQuery }) => {
    const [first = {}] = (await get(list)).json<{ data: Item[] }>().data;

    expect((await get(detail, toQuery(first))).statusCode).toBe(200);
  });

  it.each([
    { path: "transaction", query: { name: "GET /missing" }, code: "TRANSACTION_NOT_FOUND" },
    { path: "query", query: { description: "SELECT missing" }, code: "QUERY_NOT_FOUND" },
    { path: "domain", query: { address: "missing.test" }, code: "DOMAIN_NOT_FOUND" },
  ])("should answer $code for an unknown $path", async ({ path, query, code }) => {
    const response = await get(path, query);

    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code });
  });
});
