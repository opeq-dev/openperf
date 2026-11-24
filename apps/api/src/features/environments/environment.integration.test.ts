import { afterAll, describe, expect, it } from "bun:test";

import type { AuditEvent } from "@openperf/server/audit";
import { createTestClickhouse, createTestDatabase } from "@openperf/server/testing";

import { ORGANIZATION_HEADER } from "../../common/auth";
import {
  bindTestRequest,
  createTestApiToken,
  createTestApp,
  createTestOrganization,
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
const other = await createTestTenant(app);
await seedTestTelemetry({ clickhouse, database, projectId: owner.projectId });

const listEnvironments = (tenant: Pick<typeof owner, "request">) =>
  tenant.request({
    url: "/api/v1/environments",
    query: {
      from: new Date(Date.now() - 60 * 60_000).toISOString(),
      to: new Date(Date.now() + 60_000).toISOString(),
    },
  });

const setHidden = (values: string[]) =>
  owner.request({ method: "PUT", url: "/api/v1/environments/hidden", payload: { values } });

describe("environments api", () => {
  it("should list the environments the organization reports", async () => {
    await setHidden([]);
    const response = await listEnvironments(owner);
    expect(response.json()).toEqual({ environments: ["production"], hidden: [] });
  });

  it("should store hidden environments deduplicated and sorted", async () => {
    const response = await setHidden(["staging", "production", "staging"]);
    const listed = await listEnvironments(owner);
    expect(response.json()).toEqual({ hidden: ["production", "staging"] });
    expect(listed.json()).toEqual({ environments: [], hidden: ["production", "staging"] });
  });

  it("should record the change of hidden environments in the audit log", async () => {
    await setHidden(["preview"]);
    await setHidden(["qa"]);
    const response = await owner.request({
      url: "/api/v1/audit-log/events",
      query: { action: "environment.updated" },
    });
    expect(response.json<{ data: AuditEvent[] }>().data[0]).toMatchObject({
      details: { before: { hidden: ["preview"] }, after: { hidden: ["qa"] } },
    });
  });

  it("should let a write token hide environments", async () => {
    const { request } = await createTestApiToken({ app, tenant: owner, scope: "write" });
    const response = await request({
      method: "PUT",
      url: "/api/v1/environments/hidden",
      payload: { values: ["canary"] },
    });
    expect(response.json()).toEqual({ hidden: ["canary"] });
  });

  it("should list no environments for an organization without projects", async () => {
    const response = await listEnvironments({
      request: bindTestRequest({
        app,
        headers: {
          cookie: owner.cookie,
          [ORGANIZATION_HEADER]: await createTestOrganization({ app, cookie: owner.cookie }),
        },
      }),
    });

    expect(response.json()).toEqual({ environments: [], hidden: [] });
  });

  it("should keep hidden environments per organization", async () => {
    await setHidden(["internal"]);
    const response = await listEnvironments(other);
    expect(response.json()).toEqual({ environments: [], hidden: [] });
  });
});
