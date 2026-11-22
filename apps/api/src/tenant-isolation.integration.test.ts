import { createTestClickhouse, createTestDatabase } from "@openperf/server/testing";
import { afterAll, describe, expect, it } from "vite-plus/test";

import {
  createTestApp,
  createTestTenants,
  seedTestTelemetry,
  TEST_API_CLICKHOUSE_DATABASE,
  TEST_API_DATABASE_URL,
} from "./testing";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);
const clickhouse = createTestClickhouse(TEST_API_CLICKHOUSE_DATABASE);

afterAll(async () => {
  await app.close();
  await Promise.all([client.close(), clickhouse.close()]);
});

const { owner, outsider, teammate } = await createTestTenants({ app, role: "member" });
const seeded = await seedTestTelemetry({ clickhouse, database, projectId: owner.projectId });
await seedTestTelemetry({ clickhouse, database, projectId: outsider.projectId });

const window = {
  from: new Date(Date.now() - 60 * 60_000).toISOString(),
  to: new Date(Date.now() + 60_000).toISOString(),
};

const buildUrl = (path: string, query: Record<string, string> = {}) =>
  `${path}?${new URLSearchParams({ ...window, ...query }).toString()}`;

const listEndpoints = [
  "/api/v1/errors",
  "/api/v1/traces",
  "/api/v1/logs",
  "/api/v1/performance/transactions",
];

const scopedEndpoints: { path: string; query?: Record<string, string> }[] = [
  ...listEndpoints.map((path) => ({ path })),
  { path: "/api/v1/errors/series" },
  { path: "/api/v1/logs/series" },
  { path: "/api/v1/traces/series" },
  { path: "/api/v1/performance/backend/overview" },
  { path: "/api/v1/performance/frontend/overview" },
  { path: "/api/v1/performance/transaction", query: { name: "GET /checkout" } },
  { path: "/api/v1/performance/queries" },
  { path: "/api/v1/performance/query", query: { description: "SELECT 1" } },
  { path: "/api/v1/performance/domains" },
  { path: "/api/v1/performance/domain", query: { address: "api.example.com" } },
  { path: "/api/v1/environments" },
];

describe("tenant isolation of telemetry", () => {
  it.each(listEndpoints)("should show data only to its own organization on %s", async (path) => {
    const own = await owner.request({ url: buildUrl(path) });
    const foreign = await outsider.request({ url: buildUrl(path) });
    expect([own.statusCode, foreign.statusCode]).toEqual([200, 200]);
    expect(own.body).toContain(owner.projectId);
    expect(foreign.body).not.toContain(owner.projectId);
    expect(foreign.body).not.toContain(seeded.traceId);
  });

  it.each(scopedEndpoints)(
    "should refuse a project of another organization on $path",
    async ({ path, query }) => {
      const response = await outsider.request({
        url: buildUrl(path, { ...query, projectIds: owner.projectId }),
      });
      expect(response.statusCode).toBe(403);
      expect(response.json()).toMatchObject({ code: "PROJECT_OUTSIDE_ORGANIZATION" });
    },
  );

  it("should open an error group for its owner only", async () => {
    const url = `/api/v1/errors/${seeded.groupId}`;
    expect((await owner.request({ url })).statusCode).toBe(200);
    expect((await outsider.request({ url })).statusCode).toBe(404);
  });

  it.each(["releases", "occurrence", "stats", "series", "suspect-commit"])(
    "should hide the %s of an error group from another organization",
    async (path) => {
      const url = buildUrl(`/api/v1/errors/${seeded.groupId}/${path}`);
      expect((await owner.request({ url })).statusCode).toBe(200);
      expect((await outsider.request({ url })).statusCode).toBe(404);
    },
  );

  it("should open a trace for its owner only", async () => {
    const url = `/api/v1/traces/${seeded.traceId}`;
    expect((await owner.request({ url })).statusCode).toBe(200);
    expect((await outsider.request({ url })).statusCode).toBe(404);
  });

  it("should leave another organization's error status untouched", async () => {
    const response = await outsider.request({
      method: "PATCH",
      url: "/api/v1/errors/status",
      payload: { ids: [seeded.groupId], status: "ignored" },
    });
    expect(response.json()).toEqual([]);
    expect(
      (await owner.request({ url: `/api/v1/errors/${seeded.groupId}` })).json<{ status: string }>()
        .status,
    ).toBe("unresolved");
  });

  it("should let the owner change the status of their error", async () => {
    const response = await owner.request({
      method: "PATCH",
      url: "/api/v1/errors/status",
      payload: { ids: [seeded.groupId], status: "resolved" },
    });
    expect(response.json<{ id: string; status: string }[]>()).toMatchObject([
      { id: seeded.groupId, status: "resolved" },
    ]);
  });

  it("should let a member triage the errors of their organization", async () => {
    const response = await teammate.request({
      method: "PATCH",
      url: "/api/v1/errors/status",
      payload: { ids: [seeded.groupId], status: "ignored" },
    });
    expect(response.statusCode).toBe(200);
    expect(response.json<{ id: string; status: string }[]>()).toMatchObject([
      { id: seeded.groupId, status: "ignored" },
    ]);
  });
});
