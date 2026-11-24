import { afterAll, beforeAll, describe, expect, it, vi } from "bun:test";

import { eq } from "drizzle-orm";
import { ulid } from "ulid";

import type { IssueSignal } from "../../../errors";
import { createBoss, errorGroup, project, webhookDelivery } from "../../../platform/postgres";
import { createTestDatabase, insertTestProject } from "../../../testing";
import { insertTestWebhook } from "../../libs/testing";
import { publishIssueSignalWebhooks } from "./publish-issue-signal-webhooks";

const { client, database } = createTestDatabase();
const boss = createBoss({ client });

beforeAll(() => boss.start());

afterAll(async () => {
  await boss.stop({ graceful: false });
  await client.close();
});

const insertSignal = async (kind: IssueSignal["kind"] = "new"): Promise<IssueSignal> => {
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

  return {
    kind,
    projectId,
    groupId: group?.id ?? "",
    fingerprint: "f1",
    environments: ["prod"],
    changedAt: group?.statusChangedAt.toISOString() ?? "",
  };
};

const subscribe = (organizationId: string) =>
  insertTestWebhook(database, { organizationId, events: ["error.created", "error.regressed"] });

const publish = (signals: IssueSignal[]) => publishIssueSignalWebhooks({ boss, database, signals });

const readDeliveries = (webhookId: string) =>
  database
    .select({ eventType: webhookDelivery.eventType })
    .from(webhookDelivery)
    .where(eq(webhookDelivery.webhookId, webhookId));

describe("publishIssueSignalWebhooks", () => {
  it("should deliver a signal only to webhooks of the group's organization", async () => {
    const signal = await insertSignal();
    const own = await subscribe(signal.projectId);
    const other = await subscribe(await insertTestProject(database));

    await publish([signal]);

    expect(await readDeliveries(own.id)).toHaveLength(1);
    expect(await readDeliveries(other.id)).toEqual([]);
  });

  it.each([
    { kind: "new" as const, eventType: "error.created" },
    { kind: "regressed" as const, eventType: "error.regressed" },
  ])("should publish a $kind signal as $eventType", async ({ kind, eventType }) => {
    const signal = await insertSignal(kind);
    const target = await subscribe(signal.projectId);

    await publish([signal]);

    expect(await readDeliveries(target.id)).toEqual([{ eventType }]);
  });

  it("should skip a signal of a demo project", async () => {
    const signal = await insertSignal();
    const target = await subscribe(signal.projectId);
    await database.update(project).set({ demo: "ready" }).where(eq(project.id, signal.projectId));

    await publish([signal]);

    expect(await readDeliveries(target.id)).toEqual([]);
  });

  it("should skip a signal whose group no longer exists", async () => {
    const signal = await insertSignal();
    const target = await subscribe(signal.projectId);

    await publish([signal, { ...signal, groupId: ulid(), fingerprint: "gone" }]);

    expect(await readDeliveries(target.id)).toHaveLength(1);
  });

  it("should deliver the same signal only once", async () => {
    const signal = await insertSignal();
    const target = await subscribe(signal.projectId);

    await publish([signal]);
    await publish([signal]);

    expect(await readDeliveries(target.id)).toHaveLength(1);
  });

  it.each([
    { name: "without signals", events: ["error.created" as const], withSignal: false },
    { name: "when no webhook subscribes", events: ["release.created" as const], withSignal: true },
  ])("should not open a transaction $name", async ({ events, withSignal }) => {
    const signal = await insertSignal();
    await insertTestWebhook(database, { organizationId: signal.projectId, events: [...events] });
    const transaction = vi.spyOn(database, "transaction");

    await publish(withSignal ? [signal] : []);

    expect(transaction).not.toHaveBeenCalled();
    transaction.mockRestore();
  });
});
