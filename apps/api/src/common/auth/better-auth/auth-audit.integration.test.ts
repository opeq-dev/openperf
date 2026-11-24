import { afterAll, describe, expect, it, onTestFinished, vi } from "bun:test";

import { listAuditEvents } from "@openperf/server/audit";
import { member } from "@openperf/server/postgres";
import { createTestDatabase } from "@openperf/server/testing";
import type { AuditAction } from "@openperf/shared";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import {
  addTestMember,
  createTestApp,
  createTestOrganization,
  createTestTenant,
  postTestAuth,
  requestSignInCode,
  requestTestOAuthConsent,
  signUpTestUser,
  TEST_API_DATABASE_URL,
} from "../../../testing";
import { ClickhouseConnection } from "../../stores";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);

afterAll(async () => {
  await app.close();
  await client.close();
});

const listEvents = async (organizationId: string, action: AuditAction) =>
  (
    await listAuditEvents({
      clickhouse: app.get(ClickhouseConnection),
      filter: { actions: [action] },
      limit: 50,
      organizationId,
    })
  ).data;

const signIn = async (email: string, otp?: string) => {
  const remoteAddress = `10.${crypto.getRandomValues(new Uint8Array(3)).join(".")}`;
  const code = await requestSignInCode({ app, email: email.toLowerCase(), remoteAddress });

  return postTestAuth({
    app,
    path: "/sign-in/email-otp",
    remoteAddress,
    payload: { email, otp: otp ?? code },
  });
};

const signInCookie = async (email: string) =>
  (await signIn(email)).cookies.map((cookie) => `${cookie.name}=${cookie.value}`).join("; ");

const consent = async (cookie: string) =>
  postTestAuth({
    app,
    cookie,
    path: "/oauth2/consent",
    payload: {
      accept: true,
      oauth_query: (await requestTestOAuthConsent({ app, cookie })).nextUrl.search.slice(1),
    },
  });

describe("auth audit", () => {
  it("should record an email code sign-in in every organization of the user", async () => {
    const owner = await createTestTenant(app);
    await signIn(owner.email);

    expect(await listEvents(owner.organizationId, "auth.signed_in")).toMatchObject([
      {
        source: "web",
        actor: { type: "user", id: owner.userId },
        details: { method: "/sign-in/email-otp" },
      },
    ]);
  });

  it.each([
    { name: "as registered", toEmail: (email: string) => email },
    { name: "in upper case", toEmail: (email: string) => email.toUpperCase() },
  ])(
    "should record a failed sign-in with its error code for a known email $name",
    async ({ toEmail }) => {
      const owner = await createTestTenant(app);
      const response = await signIn(toEmail(owner.email), "000000");

      expect(response.statusCode).toBe(400);
      expect(await listEvents(owner.organizationId, "auth.sign_in_failed")).toMatchObject([
        { outcome: "failure", errorCode: "INVALID_OTP", actor: { id: owner.userId } },
      ]);
    },
  );

  it("should record a sign-out while the session still exists", async () => {
    const owner = await createTestTenant(app);
    const response = await postTestAuth({
      app,
      cookie: await signInCookie(owner.email),
      path: "/sign-out",
      payload: {},
    });

    expect(response.statusCode).toBe(200);
    expect(await listEvents(owner.organizationId, "auth.signed_out")).toMatchObject([
      { actor: { id: owner.userId }, target: null },
    ]);
  });

  it("should record revoking the other sessions", async () => {
    const owner = await createTestTenant(app);
    await signInCookie(owner.email);
    await postTestAuth({ app, cookie: owner.cookie, path: "/revoke-other-sessions", payload: {} });

    expect(await listEvents(owner.organizationId, "auth.session_revoked")).toMatchObject([
      { actor: { id: owner.userId } },
    ]);
  });

  it("should record a member leaving the organization", async () => {
    const owner = await createTestTenant(app);
    const teammate = await addTestMember({ app, owner, role: "member" });
    const response = await postTestAuth({
      app,
      cookie: teammate.cookie,
      path: "/organization/leave",
      payload: { organizationId: owner.organizationId },
    });

    expect(response.statusCode).toBe(200);
    expect(await listEvents(owner.organizationId, "member.removed")).toMatchObject([
      { actor: { id: teammate.userId }, target: { type: "user", id: teammate.userId } },
    ]);
  });

  it("should record the owner removing a member", async () => {
    const owner = await createTestTenant(app);
    const teammate = await addTestMember({ app, owner, role: "member" });
    await postTestAuth({
      app,
      cookie: owner.cookie,
      path: "/organization/remove-member",
      payload: { memberIdOrEmail: teammate.email, organizationId: owner.organizationId },
    });

    expect(await listEvents(owner.organizationId, "member.removed")).toMatchObject([
      {
        actor: { id: owner.userId },
        target: { type: "user", id: teammate.userId },
        details: { role: "member" },
      },
    ]);
  });

  it("should record a canceled invitation", async () => {
    const owner = await createTestTenant(app);
    const email = `${crypto.randomUUID()}@openperf.test`;
    const invited = await postTestAuth({
      app,
      cookie: owner.cookie,
      path: "/organization/invite-member",
      payload: { email, role: "member", organizationId: owner.organizationId },
    });
    const invitationId = z.object({ id: z.string() }).parse(invited.json()).id;
    await postTestAuth({
      app,
      cookie: owner.cookie,
      path: "/organization/cancel-invitation",
      payload: { invitationId },
    });

    expect(await listEvents(owner.organizationId, "invitation.canceled")).toMatchObject([
      {
        actor: { id: owner.userId },
        target: { type: "invitation", id: invitationId, label: email },
      },
    ]);
  });

  it("should record an organization update with its new name and slug", async () => {
    const owner = await createTestTenant(app);
    const slug = `renamed-${crypto.randomUUID()}`;
    const response = await postTestAuth({
      app,
      cookie: owner.cookie,
      path: "/organization/update",
      payload: { organizationId: owner.organizationId, data: { name: "Renamed", slug } },
    });

    expect(response.statusCode).toBe(200);
    expect(await listEvents(owner.organizationId, "organization.updated")).toMatchObject([
      {
        actor: { id: owner.userId },
        target: { type: "organization", id: owner.organizationId, label: "Renamed" },
        details: { name: "Renamed", slug },
      },
    ]);
  });

  it.each([
    {
      name: "a consent of a user without an organization",
      prepare: async () => {
        const { cookie } = await signUpTestUser(app);
        const flow = await requestTestOAuthConsent({ app, cookie });
        return {
          cookie,
          path: "/oauth2/consent",
          payload: { accept: true, oauth_query: flow.nextUrl.search.slice(1) },
        };
      },
    },
    {
      name: "a failed passkey sign-in, which names no user",
      prepare: () =>
        Promise.resolve({ path: "/passkey/verify-authentication", payload: { response: {} } }),
    },
    {
      name: "leaving an organization without naming one",
      prepare: async () => {
        const { cookie } = await signUpTestUser(app);
        return { cookie, path: "/organization/leave", payload: {} };
      },
    },
  ])("should record nothing for $name", async ({ prepare }) => {
    const request = await prepare();
    const insert = vi.spyOn(app.get(ClickhouseConnection), "insert");
    onTestFinished(() => insert.mockRestore());
    const response = await postTestAuth({ app, ...request });
    const calls = insert.mock.calls.length;

    expect(response.statusCode).toBeLessThan(500);
    expect(calls).toBe(0);
  });

  it("should record a consent only in the active organization", async () => {
    const owner = await createTestTenant(app);
    const teammate = await addTestMember({ app, owner, role: "member" });
    const ownOrganizationId = await createTestOrganization({ app, cookie: teammate.cookie });
    await postTestAuth({
      app,
      cookie: teammate.cookie,
      path: "/organization/set-active",
      payload: { organizationId: owner.organizationId },
    });

    expect((await consent(teammate.cookie)).statusCode).toBe(200);
    expect(await listEvents(owner.organizationId, "oauth.consent_granted")).toMatchObject([
      { actor: { id: teammate.userId }, target: { type: "oauth_client" } },
    ]);
    expect(await listEvents(ownOrganizationId, "oauth.consent_granted")).toEqual([]);
  });

  it("should not record a consent in an active organization the user left", async () => {
    const owner = await createTestTenant(app);
    const teammate = await addTestMember({ app, owner, role: "member" });
    await postTestAuth({
      app,
      cookie: teammate.cookie,
      path: "/organization/set-active",
      payload: { organizationId: owner.organizationId },
    });
    const flow = await requestTestOAuthConsent({ app, cookie: teammate.cookie });
    await database
      .delete(member)
      .where(
        and(eq(member.organizationId, owner.organizationId), eq(member.userId, teammate.userId)),
      );
    const response = await postTestAuth({
      app,
      cookie: teammate.cookie,
      path: "/oauth2/consent",
      payload: { accept: true, oauth_query: flow.nextUrl.search.slice(1) },
    });

    expect(response.statusCode).toBe(200);
    expect(await listEvents(owner.organizationId, "oauth.consent_granted")).toEqual([]);
  });
});
