import { afterAll, describe, expect, it, vi } from "bun:test";

import type { ErrorGroupStatus } from "@openperf/shared";
import { eq } from "drizzle-orm";

import type { AuditActor } from "../../../audit";
import type { ClickhouseConnection, ReadCache } from "../../../platform/clickhouse";
import { errorGroup } from "../../../platform/postgres";
import { createTestDatabase, insertTestProject, insertTestUser } from "../../../testing";
import { ERROR_GROUPS_TABLE } from "../../constants";
import { updateErrorGroupStatus } from "./update-error-group-status";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

const insertGroup = async () => {
  const projectId = await insertTestProject(database);
  const [group] = await database
    .insert(errorGroup)
    .values({
      projectId,
      fingerprint: "f1",
      type: "TypeError",
      message: "boom",
      level: "error",
      platform: "browser",
      status: "unresolved",
      firstSeenAt: new Date("2026-10-01T00:00:00.000Z"),
    })
    .returning();

  if (!group) {
    throw new Error("Expected an error group");
  }

  return group;
};

interface UpdateParams {
  actor: AuditActor;
  insert?: ClickhouseConnection["insert"];
  invalidate?: ReadCache["invalidate"];
  now?: Date;
  status: ErrorGroupStatus;
}

const update = async ({
  actor,
  insert = vi.fn<ClickhouseConnection["insert"]>(),
  invalidate = vi.fn<ReadCache["invalidate"]>(() => Promise.resolve()),
  now,
  status,
}: UpdateParams) => {
  const group = await insertGroup();
  const rows = await updateErrorGroupStatus({
    audit: {
      actor,
      organizationId: group.projectId,
      oauthClient: null,
      source: "web",
      ip: null,
      userAgent: null,
      requestId: null,
    },
    cache: { invalidate },
    clickhouse: { insert },
    database,
    ids: [group.id],
    projectIds: [group.projectId],
    status,
    ...(now ? { now } : {}),
  });
  const [stored] = await database.select().from(errorGroup).where(eq(errorGroup.id, group.id));

  return { group, rows, stored };
};

const userActor = async (): Promise<AuditActor> => ({
  type: "user",
  id: await insertTestUser(database),
  label: "Ada",
});

const tables = (insert: ReturnType<typeof vi.fn<ClickhouseConnection["insert"]>>) =>
  insert.mock.calls.map(([batch]) => batch.table);

describe("updateErrorGroupStatus", () => {
  it("should change the status, bump the revision and record the user and an audit event", async () => {
    const actor = await userActor();
    const insert = vi.fn<ClickhouseConnection["insert"]>(() => Promise.resolve());

    const { rows, stored } = await update({ actor, insert, status: "resolved" });

    expect(rows).toMatchObject([{ status: "resolved" }]);
    expect(stored).toMatchObject({ status: "resolved", revision: 2, statusChangedBy: actor.id });
    expect(tables(insert)).toEqual([ERROR_GROUPS_TABLE, "audit_events"]);
  });

  it("should date the change and its audit event at the given time", async () => {
    const now = new Date("2026-10-02T08:30:00.000Z");
    const insert = vi.fn<ClickhouseConnection["insert"]>(() => Promise.resolve());

    const { stored } = await update({ actor: await userActor(), insert, now, status: "resolved" });

    expect(stored?.statusChangedAt).toEqual(now);
    expect(
      insert.mock.calls.find(([batch]) => batch.table === "audit_events")?.[0].values,
    ).toMatchObject([{ occurred_at: now.toISOString() }]);
  });

  it.each([{ type: "api_token" as const }, { type: "system" as const }])(
    "should not record who changed the status for a $type actor",
    async ({ type }) => {
      const { stored } = await update({
        actor: { type, id: crypto.randomUUID(), label: "Robot" },
        status: "ignored",
      });

      expect(stored?.statusChangedBy).toBeNull();
    },
  );

  it("should not record an audit event when the status stays the same", async () => {
    const insert = vi.fn<ClickhouseConnection["insert"]>(() => Promise.resolve());

    const { stored } = await update({ actor: await userActor(), insert, status: "unresolved" });

    expect(stored?.revision).toBe(2);
    expect(tables(insert)).toEqual([ERROR_GROUPS_TABLE]);
  });

  it("should invalidate the cached reads of the changed project", async () => {
    const invalidate = vi.fn<ReadCache["invalidate"]>(() => Promise.resolve());

    const { group } = await update({ actor: await userActor(), invalidate, status: "resolved" });

    expect(invalidate).toHaveBeenCalledWith([`error-groups:${group.projectId}`]);
  });

  it.each([
    { name: "projects", projectIds: [], ids: ["01M86K8KBDJFJST0YBNDM37GVF"] },
    { name: "groups", projectIds: ["web"], ids: [] },
  ])("should change nothing without $name", async ({ projectIds, ids }) => {
    const insert = vi.fn<ClickhouseConnection["insert"]>();

    expect(
      await updateErrorGroupStatus({
        audit: {
          actor: { type: "system", id: "system", label: "System" },
          organizationId: "organization",
          oauthClient: null,
          source: "web",
          ip: null,
          userAgent: null,
          requestId: null,
        },
        cache: { invalidate: vi.fn<ReadCache["invalidate"]>() },
        clickhouse: { insert },
        database,
        ids,
        projectIds,
        status: "resolved",
      }),
    ).toEqual([]);
    expect(insert).not.toHaveBeenCalled();
  });

  it("should return the updated groups when writing to ClickHouse fails", async () => {
    const { rows } = await update({
      actor: await userActor(),
      insert: () => Promise.reject(new Error("clickhouse down")),
      status: "resolved",
    });

    expect(rows).toMatchObject([{ status: "resolved" }]);
  });
});
