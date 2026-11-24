import { afterAll, describe, expect, it } from "bun:test";

import { apiToken } from "@openperf/server/postgres";
import { createTestDatabase } from "@openperf/server/testing";
import { eq } from "drizzle-orm";

import { ORGANIZATION_HEADER } from "../../common/auth";
import {
  createTestApiToken,
  createTestApp,
  createTestTenant,
  TEST_API_DATABASE_URL,
} from "../../testing";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);

afterAll(async () => {
  await app.close();
  await client.close();
});

const first = await createTestTenant(app);
const second = await createTestTenant(app);

const createAgedToken = async (age: number) => {
  const token = await createTestApiToken({ app, tenant: first, scope: "read" });
  const lastUsedAt = new Date(Date.now() - age);
  await database.update(apiToken).set({ lastUsedAt }).where(eq(apiToken.id, token.id));
  return { ...token, lastUsedAt };
};

const readLastUsedAt = async (id: string) => {
  const [row] = await database
    .select({ lastUsedAt: apiToken.lastUsedAt })
    .from(apiToken)
    .where(eq(apiToken.id, id));
  return row?.lastUsedAt;
};

describe("api tokens", () => {
  it("should list a token with its scope and expiry", async () => {
    const expiresAt = new Date(Date.now() + 60_000).toISOString();
    const created = await first.request({
      method: "POST",
      url: "/api/v1/api-tokens",
      payload: { name: "ci-read", scope: "read", expiresAt },
    });
    const response = await first.request({ url: "/api/v1/api-tokens" });
    expect(created.json()).not.toHaveProperty("tokenHash");
    expect(response.json<object[]>().some((token) => "tokenHash" in token)).toBe(false);
    expect(
      response
        .json<{ id: string }[]>()
        .find((token) => token.id === created.json<{ id: string }>().id),
    ).toMatchObject({ scope: "read", expiresAt });
  });

  it("should scope a token to the organization that issued it", async () => {
    const { request } = await createTestApiToken({ app, tenant: first, scope: "read" });
    const response = await request({
      url: "/api/v1/projects",
      headers: { [ORGANIZATION_HEADER]: second.organizationId },
    });
    expect(response.json<{ id: string }[]>().map((project) => project.id)).toEqual([
      first.projectId,
    ]);
  });

  it.each([
    { tenant: second, status: 200 },
    { tenant: first, status: 403 },
  ])(
    "should answer $status to a token that renames a project of its own or another organization",
    async ({ tenant, status }) => {
      const { request } = await createTestApiToken({ app, tenant: second, scope: "write" });
      const response = await request({
        method: "PATCH",
        url: `/api/v1/projects/${tenant.projectId}`,
        payload: { name: "Renamed by ci" },
      });
      expect(response.statusCode).toBe(status);
    },
  );

  it("should reject a revoked token", async () => {
    const { id, request } = await createTestApiToken({ app, tenant: first, scope: "read" });
    await first.request({ method: "DELETE", url: `/api/v1/api-tokens/${id}` });
    const response = await request({ url: "/api/v1/projects" });
    expect(response.statusCode).toBe(401);
  });

  it("should reject a token once it expires", async () => {
    const { id, request } = await createTestApiToken({ app, tenant: first, scope: "read" });
    await database
      .update(apiToken)
      .set({ expiresAt: new Date(Date.now() - 1000) })
      .where(eq(apiToken.id, id));
    const response = await request({ url: "/api/v1/projects" });
    expect(response.statusCode).toBe(401);
    expect(response.json()).toMatchObject({ code: "API_TOKEN_INVALID" });
  });

  it("should answer 404 when another organization revokes a token", async () => {
    const { id, request } = await createTestApiToken({ app, tenant: first, scope: "read" });
    const response = await second.request({ method: "DELETE", url: `/api/v1/api-tokens/${id}` });
    const used = await request({ url: "/api/v1/projects" });
    expect(response.statusCode).toBe(404);
    expect(used.statusCode).toBe(200);
  });

  it("should record the last use only after the touch interval", async () => {
    const recent = await createAgedToken(30_000);
    const stale = await createAgedToken(120_000);

    await recent.request({ url: "/api/v1/projects" });
    await stale.request({ url: "/api/v1/projects" });

    let updatedLastUsedAt = await readLastUsedAt(stale.id);
    while (updatedLastUsedAt?.getTime() === stale.lastUsedAt?.getTime()) {
      await Bun.sleep(20);
      updatedLastUsedAt = await readLastUsedAt(stale.id);
    }
    expect(updatedLastUsedAt).not.toEqual(stale.lastUsedAt);
    expect(await readLastUsedAt(recent.id)).toEqual(recent.lastUsedAt);
  });
});
