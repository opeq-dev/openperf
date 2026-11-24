import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { readReleaseHealth } from "../..";
import { createCache } from "../../../platform/cache";
import { ReadCache } from "../../../platform/clickhouse";
import {
  buildTestSpanRow,
  createTestClickhouse,
  createTestDatabase,
  insertTestProject,
} from "../../../testing";
import { insertTestReleaseProject } from "../../libs/testing";

const clickhouse = createTestClickhouse();
const { client, database } = createTestDatabase();
const context = {
  cache: new ReadCache({ cache: createCache({ namespace: crypto.randomUUID() }), clickhouse }),
  clickhouse,
};

const webId = await insertTestProject(database);
const apiId = await insertTestProject(database, webId);

const ship = (projectId: string, release: { createdAt: string; version: string }) =>
  insertTestReleaseProject(database, { organizationId: webId, projectId, ...release });

await ship(webId, { version: "1.0.0", createdAt: "2026-09-01T00:00:00Z" });
const web = await ship(webId, { version: "2.0.0", createdAt: "2026-09-02T00:00:00Z" });
const api = await ship(apiId, { version: "2.0.0", createdAt: "2026-09-02T00:00:00Z" });

interface BuildTransactionsParams {
  failed: number;
  projectId: string;
  version: string;
}

const buildTransactions = ({ projectId, version, failed }: BuildTransactionsParams) =>
  Array.from({ length: 200 }, (_, index) =>
    buildTestSpanRow({
      project_id: projectId,
      trace_id: crypto.randomUUID(),
      span_id: crypto.randomUUID(),
      status: index < failed ? "error" : "ok",
      start_time: "2026-11-01T10:00:00.000000Z",
      end_time: "2026-11-01T10:00:00.100000Z",
      duration_ns: "100000000",
      resource_attributes: { "service.version": version },
    }),
  );

beforeAll(async () => {
  const values = [
    ...buildTransactions({ projectId: webId, version: "1.0.0", failed: 0 }),
    ...buildTransactions({ projectId: webId, version: "2.0.0", failed: 20 }),
    ...buildTransactions({ projectId: apiId, version: "2.0.0", failed: 0 }),
  ];

  await clickhouse.insert({ table: "spans", columns: Object.keys(values[0] ?? {}), values });
});

afterAll(async () => {
  await clickhouse.close();
  await client.close();
});

describe("readReleaseHealth", () => {
  it("should compare each project with its previous release and roll the totals up", async () => {
    const health = await readReleaseHealth({ context, database, components: [web, api] });

    expect(health.projects).toMatchObject([
      {
        projectId: webId,
        status: "regressed",
        version: "2.0.0",
        previousVersion: "1.0.0",
        current: { transactions: 200, failureRate: 0.1, p50Ms: 100 },
        previous: { transactions: 200, failureRate: 0 },
      },
      {
        projectId: apiId,
        status: "healthy",
        previousVersion: null,
        current: { transactions: 200, failureRate: 0 },
        previous: null,
      },
    ]);
    expect(health.total).toMatchObject({
      status: "regressed",
      current: { transactions: 400, failureRate: 0.05, newIssues: 0 },
      previous: { transactions: 200, failureRate: 0 },
    });
  });

  it("should leave the previous totals empty when no project had an earlier release", async () => {
    const health = await readReleaseHealth({ context, database, components: [api] });

    expect(health.total).toMatchObject({ status: "healthy", previous: null });
  });
});
