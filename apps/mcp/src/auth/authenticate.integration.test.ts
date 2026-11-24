import { afterAll, describe, expect, it, vi } from "bun:test";

import { oauthClient } from "@openperf/server/postgres";
import { createTestDatabase, insertTestProject } from "@openperf/server/testing";
import { MCP_READ_SCOPE, MCP_WRITE_SCOPE } from "@openperf/shared";

import { insertTestApiToken, insertTestMember, TEST_MCP_DATABASE_URL } from "../testing";
import type { VerifyAccessToken } from "../types";
import { authenticate } from "./authenticate";

const { client, database } = createTestDatabase(TEST_MCP_DATABASE_URL);
const organizationId = await insertTestProject(database);
const userId = await insertTestMember({ database, organizationId, role: "admin" });
const clientId = crypto.randomUUID();

await database
  .insert(oauthClient)
  .values({ id: clientId, clientId, name: "Claude", redirectUris: ["https://claude.test/cb"] });

afterAll(() => client.close());

const verifyWith = (claims: Awaited<ReturnType<VerifyAccessToken>>) =>
  vi.fn<VerifyAccessToken>(() => Promise.resolve(claims));

const authenticateOAuth = (claims: Awaited<ReturnType<VerifyAccessToken>>) =>
  authenticate({
    database,
    authorization: "Bearer access-token",
    verifyAccessToken: verifyWith(claims),
  });

const authenticateApiToken = (token: string) =>
  authenticate({
    database,
    authorization: `Bearer ${token}`,
    verifyAccessToken: verifyWith(null),
  });

describe("authenticate", () => {
  it.each([
    { scope: "read" as const, writable: false },
    { scope: "write" as const, writable: true },
  ])("should allow changes from a $scope API token: $writable", async ({ scope, writable }) => {
    const { id, token } = await insertTestApiToken({ database, organizationId, scope });

    expect(await authenticateApiToken(token)).toEqual({
      id: `token:${id}`,
      actor: { type: "api_token", id, label: `ci-${scope}` },
      oauthClient: null,
      organizationId,
      role: null,
      userId: null,
      writable,
    });
  });

  it("should reject an unknown API token", async () => {
    expect(await authenticateApiToken(`opt_${crypto.randomUUID()}`)).toBeNull();
  });

  it("should reject an expired API token", async () => {
    const { token } = await insertTestApiToken({
      database,
      organizationId,
      scope: "write",
      expiresAt: new Date(Date.now() - 1000),
    });

    expect(await authenticateApiToken(token)).toBeNull();
  });

  it("should not hand an API token to the access token verifier", async () => {
    const { token } = await insertTestApiToken({ database, organizationId, scope: "read" });
    const verifyAccessToken = verifyWith(null);

    await authenticate({ database, authorization: `Bearer ${token}`, verifyAccessToken });

    expect(verifyAccessToken).not.toHaveBeenCalled();
  });

  it.each([
    { scopes: [MCP_READ_SCOPE], writable: false },
    { scopes: [MCP_READ_SCOPE, MCP_WRITE_SCOPE], writable: true },
  ])("should allow changes from an OAuth token with $scopes: $writable", async (row) => {
    expect(
      await authenticateOAuth({ userId, clientId, organizationId, scopes: [...row.scopes] }),
    ).toEqual({
      id: `user:${userId}`,
      actor: { type: "user", id: userId, label: userId },
      oauthClient: { id: clientId, name: "Claude" },
      organizationId,
      role: "admin",
      userId,
      writable: row.writable,
    });
  });

  it("should name an unregistered OAuth client by its id", async () => {
    expect(
      await authenticateOAuth({
        userId,
        clientId: "unknown-client",
        organizationId,
        scopes: [MCP_READ_SCOPE],
      }),
    ).toMatchObject({ oauthClient: { id: "unknown-client", name: "unknown-client" } });
  });

  it("should reject an OAuth token without the read scope", async () => {
    expect(
      await authenticateOAuth({ userId, clientId, organizationId, scopes: [MCP_WRITE_SCOPE] }),
    ).toBeNull();
  });

  it("should reject an OAuth token for an organization the user has left", async () => {
    expect(
      await authenticateOAuth({
        userId,
        clientId,
        organizationId: await insertTestProject(database),
        scopes: [MCP_READ_SCOPE],
      }),
    ).toBeNull();
  });

  it("should reject a token the verifier refuses", async () => {
    expect(await authenticateOAuth(null)).toBeNull();
  });
});
