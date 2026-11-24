import { afterAll, beforeAll, describe, expect, it, vi } from "bun:test";

import { and, eq, inArray, sql } from "drizzle-orm";

import {
  alertEvent,
  alertRule,
  alertRuleSubscriber,
  alertState,
  createBoss,
  ensureQueues,
  errorGroup,
  member,
  notificationDelivery,
} from "../../../platform/postgres";
import {
  createTestClickhouse,
  createTestDatabase,
  insertTestProject,
  insertTestUser,
} from "../../../testing";
import { alertQueueOptions, alertQueues } from "../../libs/queue";
import { evaluateAlertRule } from "./evaluate-alert-rule";

const { client, database } = createTestDatabase();
const clickhouse = createTestClickhouse();
const boss = createBoss({ client });

beforeAll(async () => {
  await boss.start();
  await ensureQueues({ boss, queues: alertQueueOptions });
});

afterAll(async () => {
  await boss.stop({ graceful: false });
  await Promise.all([client.close(), clickhouse.close()]);
});

const now = new Date(Math.floor(Date.now() / 60_000) * 60_000);

const minutesAgo = (minutes: number) => new Date(now.getTime() - minutes * 60_000);

const createRule = async (overrides: Partial<typeof alertRule.$inferInsert> = {}) => {
  const projectId = await insertTestProject(database);
  const userId = await insertTestUser(database);
  await database
    .insert(member)
    .values({ id: crypto.randomUUID(), userId, organizationId: projectId, role: "owner" });

  const [rule] = await database
    .insert(alertRule)
    .values({
      organizationId: projectId,
      projectId,
      name: "Checkout errors",
      kind: "error_count",
      comparison: "above",
      threshold: 2,
      windowMinutes: 15,
      ...overrides,
    })
    .returning();

  if (!rule) {
    throw new Error("Expected an alert rule");
  }

  await database.insert(alertRuleSubscriber).values({ ruleId: rule.id, userId });

  return rule;
};

interface RecordErrorsParams {
  at?: Date;
  count: number;
  fingerprint?: string;
  projectId: string;
}

const recordErrors = ({
  projectId,
  count,
  at = minutesAgo(5),
  fingerprint = "f1",
}: RecordErrorsParams) =>
  clickhouse.insert({
    table: "error_events",
    columns: ["id", "project_id", "fingerprint", "timestamp", "environment"],
    values: Array.from({ length: count }, () => ({
      id: crypto.randomUUID(),
      project_id: projectId,
      fingerprint,
      timestamp: at.toISOString(),
      environment: "prod",
    })),
  });

interface RecordTransactionParams {
  durationMs: number;
  projectId: string;
}

const recordTransaction = ({ projectId, durationMs }: RecordTransactionParams) =>
  clickhouse.insert({
    table: "spans",
    columns: [
      "project_id",
      "trace_id",
      "span_id",
      "is_transaction",
      "status",
      "start_time",
      "end_time",
      "duration_ns",
      "environment",
    ],
    values: [
      {
        project_id: projectId,
        trace_id: crypto.randomUUID(),
        span_id: crypto.randomUUID(),
        is_transaction: true,
        status: "ok",
        start_time: minutesAgo(2).toISOString(),
        end_time: minutesAgo(2).toISOString(),
        duration_ns: String(durationMs * 1_000_000),
        environment: "prod",
      },
    ],
  });

interface InsertGroupParams {
  fingerprint: string;
  projectId: string;
  status: "ignored" | "unresolved";
}

const insertGroup = ({ projectId, fingerprint, status }: InsertGroupParams) =>
  database.insert(errorGroup).values({
    projectId,
    fingerprint,
    type: "TypeError",
    message: `boom ${fingerprint}`,
    level: "error",
    platform: "browser",
    status,
    firstSeenAt: minutesAgo(60),
  });

const evaluate = (ruleId: string, at = now) =>
  evaluateAlertRule({ boss, clickhouse, database, ruleId, now: at });

const readEvents = (ruleId: string) =>
  database.select().from(alertEvent).where(eq(alertEvent.ruleId, ruleId)).orderBy(alertEvent.id);

const countDeliverJobs = async (ruleId: string) => {
  const deliveries = await database
    .select({ id: notificationDelivery.id })
    .from(notificationDelivery)
    .innerJoin(alertEvent, eq(alertEvent.id, notificationDelivery.eventId))
    .where(eq(alertEvent.ruleId, ruleId));

  if (deliveries.length === 0) {
    return 0;
  }

  const [row] = await database.execute<{ count: number }>(
    sql`SELECT count(*)::int AS count FROM pgboss.job WHERE name = ${alertQueues.deliver} AND data->>'deliveryId' IN (${sql.join(
      deliveries.map((delivery) => sql`${delivery.id}`),
      sql`, `,
    )})`,
  );

  return row?.count ?? 0;
};

describe("evaluateAlertRule", () => {
  it("should fire once the error count crosses the threshold and queue a delivery per subscriber", async () => {
    const rule = await createRule();
    await recordErrors({ projectId: rule.projectId, count: 3 });
    await evaluate(rule.id);
    const [event] = await readEvents(rule.id);
    expect(event).toMatchObject({
      type: "firing",
      dedupeKey: `firing:${rule.id}:${now.toISOString()}`,
      snapshot: { value: 3, threshold: 2, ruleName: "Checkout errors" },
    });
    expect(await countDeliverJobs(rule.id)).toBe(1);
  });

  it("should stay quiet below the threshold", async () => {
    const rule = await createRule();
    await recordErrors({ projectId: rule.projectId, count: 2 });
    await evaluate(rule.id);
    expect(await readEvents(rule.id)).toEqual([]);
    const [state] = await database.select().from(alertState).where(eq(alertState.ruleId, rule.id));
    expect(state).toMatchObject({ phase: "ok", lastValue: 2 });
  });

  it("should ignore errors outside the rule window", async () => {
    const rule = await createRule();
    await recordErrors({ projectId: rule.projectId, count: 5, at: minutesAgo(30) });
    await evaluate(rule.id);
    expect(await readEvents(rule.id)).toEqual([]);
  });

  it("should not notify again while the rule keeps firing", async () => {
    const rule = await createRule();
    await recordErrors({ projectId: rule.projectId, count: 3 });
    await evaluate(rule.id);
    await evaluate(rule.id, new Date(now.getTime() + 60_000));
    expect((await readEvents(rule.id)).map((event) => event.type)).toEqual(["firing"]);
  });

  it("should announce recovery when the count falls back", async () => {
    const rule = await createRule({ windowMinutes: 10 });
    await recordErrors({ projectId: rule.projectId, count: 3 });
    await evaluate(rule.id);
    await evaluate(rule.id, new Date(now.getTime() + 20 * 60_000));
    expect((await readEvents(rule.id)).map((event) => event.type)).toEqual(["firing", "resolved"]);
  });

  it("should date events and their deliveries at the evaluation time", async () => {
    const rule = await createRule({ windowMinutes: 10 });
    const recovery = new Date(now.getTime() + 20 * 60_000);
    await recordErrors({ projectId: rule.projectId, count: 3 });
    await evaluate(rule.id);
    await evaluate(rule.id, recovery);
    const events = await readEvents(rule.id);
    const deliveries = await database
      .select({ createdAt: notificationDelivery.createdAt })
      .from(notificationDelivery)
      .innerJoin(alertEvent, eq(alertEvent.id, notificationDelivery.eventId))
      .where(eq(alertEvent.ruleId, rule.id));
    expect(events.map((event) => event.createdAt)).toEqual([now, recovery]);
    expect(
      deliveries
        .map((delivery) => delivery.createdAt)
        .toSorted((left, right) => left.getTime() - right.getTime()),
    ).toEqual([now, recovery]);
  });

  it("should keep a latency alert firing through a short gap in transactions", async () => {
    const rule = await createRule({ kind: "p95_latency", threshold: 500, windowMinutes: 5 });
    await recordTransaction({ projectId: rule.projectId, durationMs: 2000 });
    await evaluate(rule.id);
    await evaluate(rule.id, new Date(now.getTime() + 10 * 60_000));
    expect((await readEvents(rule.id)).map((event) => event.type)).toEqual(["firing"]);
    const [state] = await database.select().from(alertState).where(eq(alertState.ruleId, rule.id));
    expect(state).toMatchObject({ phase: "firing", lastValue: null });
  });

  it("should resolve a firing latency alert after an hour without transactions", async () => {
    const rule = await createRule({ kind: "p95_latency", threshold: 500, windowMinutes: 5 });
    await recordTransaction({ projectId: rule.projectId, durationMs: 2000 });
    await evaluate(rule.id);
    await evaluate(rule.id, new Date(now.getTime() + 61 * 60_000));
    expect((await readEvents(rule.id)).map((event) => [event.type, event.snapshot.value])).toEqual([
      ["firing", 2000],
      ["resolved", null],
    ]);
  });

  it("should stay quiet for a below rule that never saw a transaction", async () => {
    const rule = await createRule({
      kind: "failure_rate",
      comparison: "below",
      threshold: 50,
      windowMinutes: 5,
    });
    await evaluate(rule.id);
    expect(await readEvents(rule.id)).toEqual([]);
  });

  it("should fire only once when evaluations of a rule race", async () => {
    const rule = await createRule();
    await recordErrors({ projectId: rule.projectId, count: 3 });
    await Promise.all(Array.from({ length: 5 }, () => evaluate(rule.id)));
    expect(await readEvents(rule.id)).toHaveLength(1);
    expect(await countDeliverJobs(rule.id)).toBe(1);
  });

  it("should roll back the event and the state when queueing the delivery fails", async () => {
    const rule = await createRule();
    await recordErrors({ projectId: rule.projectId, count: 3 });
    vi.spyOn(boss, "insert").mockRejectedValueOnce(new Error("queue down"));
    await expect(evaluate(rule.id)).rejects.toThrow("queue down");
    expect(await readEvents(rule.id)).toEqual([]);
    expect(
      await database
        .select()
        .from(alertState)
        .where(inArray(alertState.ruleId, [rule.id])),
    ).toEqual([]);
  });

  it("should raise a spike for each busy issue but not for an ignored one", async () => {
    const rule = await createRule({ kind: "issue_spike", threshold: 3, comparison: null });
    await insertGroup({ projectId: rule.projectId, fingerprint: "busy", status: "unresolved" });
    await insertGroup({ projectId: rule.projectId, fingerprint: "muted", status: "ignored" });
    await insertGroup({ projectId: rule.projectId, fingerprint: "calm", status: "unresolved" });
    await recordErrors({ projectId: rule.projectId, count: 3, fingerprint: "busy" });
    await recordErrors({ projectId: rule.projectId, count: 4, fingerprint: "muted" });
    await recordErrors({ projectId: rule.projectId, count: 1, fingerprint: "calm" });
    await evaluate(rule.id);
    const events = await readEvents(rule.id);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      type: "spike",
      subject: "busy",
      snapshot: { value: 3, group: { type: "TypeError", message: "boom busy" } },
    });
  });

  it.each([
    { name: "the last minute of a one-minute window", windowMinutes: 1, secondsAgo: 30 },
    { name: "the oldest minute of a five-minute window", windowMinutes: 5, secondsAgo: 270 },
  ])("should raise a spike for errors in $name", async ({ windowMinutes, secondsAgo }) => {
    const rule = await createRule({ kind: "issue_spike", threshold: 3, windowMinutes });
    await insertGroup({ projectId: rule.projectId, fingerprint: "busy", status: "unresolved" });
    await recordErrors({
      projectId: rule.projectId,
      count: 3,
      fingerprint: "busy",
      at: new Date(now.getTime() - secondsAgo * 1000),
    });
    await evaluate(rule.id);
    expect((await readEvents(rule.id)).map((event) => `${event.type}:${event.subject}`)).toEqual([
      "spike:busy",
    ]);
  });

  it("should count errors of the unfinished minute once it closes", async () => {
    const rule = await createRule({ kind: "issue_spike", threshold: 3, windowMinutes: 5 });
    await insertGroup({ projectId: rule.projectId, fingerprint: "busy", status: "unresolved" });
    await recordErrors({
      projectId: rule.projectId,
      count: 3,
      fingerprint: "busy",
      at: new Date(now.getTime() + 10_000),
    });
    await evaluate(rule.id, new Date(now.getTime() + 30_000));
    expect(await readEvents(rule.id)).toEqual([]);
    await evaluate(rule.id, new Date(now.getTime() + 60_000));
    expect((await readEvents(rule.id)).map((event) => `${event.type}:${event.subject}`)).toEqual([
      "spike:busy",
    ]);
  });

  it("should resolve a spike once its issue calms down", async () => {
    const rule = await createRule({ kind: "issue_spike", threshold: 3, windowMinutes: 10 });
    await insertGroup({ projectId: rule.projectId, fingerprint: "busy", status: "unresolved" });
    await recordErrors({ projectId: rule.projectId, count: 3, fingerprint: "busy" });
    await evaluate(rule.id);
    await evaluate(rule.id, new Date(now.getTime() + 20 * 60_000));
    expect((await readEvents(rule.id)).map((event) => `${event.type}:${event.subject}`)).toEqual([
      "spike:busy",
      "resolved:busy",
    ]);
  });

  it("should resolve a spike when the issue is ignored", async () => {
    const rule = await createRule({ kind: "issue_spike", threshold: 3, comparison: null });
    await insertGroup({ projectId: rule.projectId, fingerprint: "noisy", status: "unresolved" });
    await recordErrors({ projectId: rule.projectId, count: 3, fingerprint: "noisy" });
    await evaluate(rule.id);

    await database
      .update(errorGroup)
      .set({ status: "ignored" })
      .where(and(eq(errorGroup.projectId, rule.projectId), eq(errorGroup.fingerprint, "noisy")));

    await evaluate(rule.id, new Date(now.getTime() + 60_000));
    expect((await readEvents(rule.id)).map((event) => `${event.type}:${event.subject}`)).toEqual([
      "spike:noisy",
      "resolved:noisy",
    ]);
  });

  it("should fire a new event when the count crosses the threshold again after recovery", async () => {
    const rule = await createRule({ windowMinutes: 10 });
    await recordErrors({ projectId: rule.projectId, count: 3 });
    await evaluate(rule.id);
    await evaluate(rule.id, new Date(now.getTime() + 20 * 60_000));
    await recordErrors({
      projectId: rule.projectId,
      count: 3,
      at: new Date(now.getTime() + 35 * 60_000),
    });
    await evaluate(rule.id, new Date(now.getTime() + 40 * 60_000));
    const events = await readEvents(rule.id);
    expect(events.map((event) => event.type)).toEqual(["firing", "resolved", "firing"]);
    expect(new Set(events.map((event) => event.dedupeKey)).size).toBe(3);
  });

  it.each([
    { name: "disabled", values: { enabled: false } },
    { name: "muted", values: { mutedUntil: new Date(now.getTime() + 60 * 60_000) } },
  ])("should do nothing for a $name rule", async ({ values }) => {
    const rule = await createRule(values);
    await recordErrors({ projectId: rule.projectId, count: 3 });
    await evaluate(rule.id);
    expect(await readEvents(rule.id)).toEqual([]);
    expect(await database.select().from(alertState).where(eq(alertState.ruleId, rule.id))).toEqual(
      [],
    );
  });

  it("should not raise a spike for errors without a known issue", async () => {
    const rule = await createRule({ kind: "issue_spike", threshold: 3, comparison: null });
    await recordErrors({ projectId: rule.projectId, count: 3, fingerprint: "orphan" });
    await evaluate(rule.id);
    expect(await readEvents(rule.id)).toEqual([]);
  });

  it("should raise a spike when the same fingerprint is ignored only in another project", async () => {
    const rule = await createRule({ kind: "issue_spike", threshold: 3, comparison: null });
    await insertGroup({ projectId: rule.projectId, fingerprint: "busy", status: "unresolved" });
    await insertGroup({
      projectId: await insertTestProject(database),
      fingerprint: "busy",
      status: "ignored",
    });
    await recordErrors({ projectId: rule.projectId, count: 3, fingerprint: "busy" });
    await evaluate(rule.id);
    expect((await readEvents(rule.id)).map((event) => `${event.type}:${event.subject}`)).toEqual([
      "spike:busy",
    ]);
  });

  it("should fall back to the evaluation time in dedupe keys when a firing state lacks firingSince", async () => {
    const metricRule = await createRule();
    const spikeRule = await createRule({ kind: "issue_spike", threshold: 3, comparison: null });
    await insertGroup({
      projectId: spikeRule.projectId,
      fingerprint: "busy",
      status: "unresolved",
    });
    await database.insert(alertState).values([
      { ruleId: metricRule.id, subject: "", phase: "firing", firingSince: null },
      { ruleId: spikeRule.id, subject: "busy", phase: "firing", firingSince: null },
    ]);

    await evaluate(metricRule.id);
    await evaluate(spikeRule.id);

    expect(await readEvents(metricRule.id)).toMatchObject([
      { type: "resolved", dedupeKey: `resolved:${metricRule.id}:${now.toISOString()}` },
    ]);
    expect(await readEvents(spikeRule.id)).toMatchObject([
      { type: "resolved", dedupeKey: `resolved:${spikeRule.id}:busy:${now.toISOString()}` },
    ]);
  });
});
