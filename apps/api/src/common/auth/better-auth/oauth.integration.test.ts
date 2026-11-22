import { member } from "@openperf/server/postgres";
import { createTestDatabase } from "@openperf/server/testing";
import { MCP_ORGANIZATION_CLAIM, toMcpResourceUrl } from "@openperf/shared";
import { and, eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vite-plus/test";
import { z } from "zod";

import {
  createTestApp,
  createTestEnvironment,
  createTestTenant,
  postTestAuth,
  requestTestOAuthConsent,
  signUpTestUser,
  TEST_API_DATABASE_URL,
} from "../../../testing";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);

afterAll(async () => {
  await app.close();
  await client.close();
});

const mcpResource = toMcpResourceUrl(createTestEnvironment().MCP_ORIGIN);

const revokeMembership = (tenant: { organizationId: string; userId: string }) =>
  database
    .delete(member)
    .where(and(eq(member.organizationId, tenant.organizationId), eq(member.userId, tenant.userId)));

describe("OAuth for MCP", () => {
  it("should add the MCP resource to an authorization request without one", async () => {
    const owner = await createTestTenant(app);
    const { postLoginUrl } = await requestTestOAuthConsent({ app, cookie: owner.cookie });

    expect(postLoginUrl.searchParams.get("resource")).toBe(mcpResource);
  });

  it("should send a member of the active organization on to the consent page", async () => {
    const owner = await createTestTenant(app);
    const { nextUrl } = await requestTestOAuthConsent({ app, cookie: owner.cookie });

    expect(nextUrl.pathname).toBe("/oauth/consent");
  });

  it.each([
    { name: "without an organization", setup: async () => (await signUpTestUser(app)).cookie },
    {
      name: "whose active organization membership was revoked",
      setup: async () => {
        const owner = await createTestTenant(app);
        await revokeMembership(owner);
        return owner.cookie;
      },
    },
  ])("should send a user $name back to the organization step", async ({ setup }) => {
    const { nextUrl } = await requestTestOAuthConsent({ app, cookie: await setup() });

    expect(nextUrl.pathname).toBe("/oauth/organization");
  });

  it.each([
    { name: "a member of the active organization", revoked: false },
    { name: "a user who lost the membership before consenting", revoked: true },
  ])("should scope the access token of $name", async ({ revoked }) => {
    const owner = await createTestTenant(app);
    const flow = await requestTestOAuthConsent({ app, cookie: owner.cookie });

    if (revoked) {
      await revokeMembership(owner);
    }

    const consented = await postTestAuth({
      app,
      cookie: owner.cookie,
      path: "/oauth2/consent",
      payload: { accept: true, oauth_query: flow.nextUrl.search.slice(1) },
    });
    const code = new URL(
      z.object({ url: z.string() }).parse(consented.json()).url,
    ).searchParams.get("code");
    const token = await app.inject({
      method: "POST",
      url: "/api/auth/oauth2/token",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      payload: new URLSearchParams({
        grant_type: "authorization_code",
        code: code ?? "",
        redirect_uri: flow.redirectUri,
        client_id: flow.clientId,
        code_verifier: flow.codeVerifier,
        resource: mcpResource,
      }).toString(),
    });
    const accessToken = z.object({ access_token: z.string() }).parse(token.json()).access_token;
    const claims = z
      .record(z.string(), z.unknown())
      .parse(JSON.parse(Buffer.from(accessToken.split(".")[1] ?? "", "base64url").toString()));

    expect(claims[MCP_ORGANIZATION_CLAIM]).toBe(revoked ? undefined : owner.organizationId);
  });

  it("should rate limit invitations after 20 a minute from one address", async () => {
    const owner = await createTestTenant(app);
    const remoteAddress = `10.${crypto.getRandomValues(new Uint8Array(3)).join(".")}`;
    const statuses = [];

    for (let index = 0; index < 21; index += 1) {
      const response = await postTestAuth({
        app,
        cookie: owner.cookie,
        remoteAddress,
        path: "/organization/invite-member",
        payload: {
          email: `${crypto.randomUUID()}@openperf.test`,
          role: "member",
          organizationId: owner.organizationId,
        },
      });
      statuses.push(response.statusCode);
    }

    expect(statuses).toEqual([...Array.from({ length: 20 }, () => 200), 429]);
  });
});
