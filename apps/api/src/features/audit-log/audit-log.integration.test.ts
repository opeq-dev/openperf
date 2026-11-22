import type { AuditEvent } from "@openperf/server/audit";
import { member } from "@openperf/server/postgres";
import { createTestDatabase } from "@openperf/server/testing";
import { and, eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vite-plus/test";

import {
  addTestMember,
  createTestApp,
  createTestTenant,
  postTestAuth,
  TEST_API_DATABASE_URL,
} from "../../testing";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);

afterAll(async () => {
  await app.close();
  await client.close();
});

const owner = await createTestTenant(app);
const teammate = await addTestMember({ app, owner, role: "member" });

const listEvents = async (query: string) => {
  const response = await owner.request({ url: `/api/v1/audit-log/events?${query}` });

  return response.json<{ data: AuditEvent[] }>().data;
};

const openEvent = (id: string) => owner.request({ url: `/api/v1/audit-log/events/${id}` });

describe("audit log", () => {
  it("should record a change made in the app with its actor, source and target", async () => {
    expect(await listEvents("action=project.created")).toMatchObject([
      {
        source: "web",
        actor: { type: "user", id: owner.userId },
        target: { type: "project", id: owner.projectId },
      },
    ]);
  });

  it("should record the invitation and its acceptance", async () => {
    const events = await listEvents("action=invitation.sent&action=invitation.accepted");

    expect(events.map((event) => [event.action, event.actor.id])).toEqual([
      ["invitation.accepted", teammate.userId],
      ["invitation.sent", owner.userId],
    ]);
  });

  it("should record a role change with the previous role and the owner as the actor", async () => {
    const [found] = await database
      .select({ id: member.id })
      .from(member)
      .where(
        and(eq(member.organizationId, owner.organizationId), eq(member.userId, teammate.userId)),
      );

    await postTestAuth({
      app,
      cookie: owner.cookie,
      path: "/organization/update-member-role",
      payload: { memberId: found?.id, role: "admin", organizationId: owner.organizationId },
    });

    expect(await listEvents("action=member.role_changed")).toMatchObject([
      {
        actor: { id: owner.userId },
        target: { id: teammate.userId },
        details: { before: { role: "member" }, after: { role: "admin" } },
      },
    ]);
  });

  it("should record a logo change as an organization update", async () => {
    const removed = await owner.request({ method: "DELETE", url: "/api/v1/organizations/logo" });

    expect(removed.json()).toEqual({ logo: null });
    expect(await listEvents("action=organization.updated")).toMatchObject([
      {
        source: "web",
        actor: { type: "user", id: owner.userId },
        target: { type: "organization", id: owner.organizationId },
      },
    ]);
  });

  it("should open one event by its id and answer 404 for an unknown id", async () => {
    const [created] = await listEvents("action=project.created");

    expect((await openEvent(created?.id ?? "")).json()).toMatchObject({
      id: created?.id,
      action: "project.created",
    });
    expect((await openEvent(crypto.randomUUID())).json()).toMatchObject({
      code: "AUDIT_EVENT_NOT_FOUND",
    });
  });
});
