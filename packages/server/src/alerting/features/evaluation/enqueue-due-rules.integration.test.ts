import { sql } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";

import { alertRule, createBoss, ensureQueues } from "../../../platform/postgres";
import { createTestDatabase, insertTestProject } from "../../../testing";
import { alertQueueOptions, alertQueues } from "../../libs/queue";
import { enqueueDueRules } from "./enqueue-due-rules";

const { client, database } = createTestDatabase();
const boss = createBoss({ client });

beforeAll(async () => {
  await boss.start();
  await ensureQueues({ boss, queues: alertQueueOptions });
});

afterAll(async () => {
  await boss.stop({ graceful: false });
  await client.close();
});

const now = new Date("2026-09-12T12:00:00.000Z");

const insertRule = async (overrides: Partial<typeof alertRule.$inferInsert> = {}) => {
  const projectId = await insertTestProject(database);
  const [rule] = await database
    .insert(alertRule)
    .values({
      organizationId: projectId,
      projectId,
      name: "rule",
      kind: "error_count",
      ...overrides,
    })
    .returning({ id: alertRule.id });

  if (!rule) {
    throw new Error("Expected an alert rule");
  }

  return rule.id;
};

const countQueued = async (ruleId: string) => {
  const [row] = await database.execute<{ count: number }>(
    sql`SELECT count(*)::int AS count FROM pgboss.job WHERE name = ${alertQueues.evaluateRule} AND data->>'ruleId' = ${ruleId}`,
  );

  return row?.count ?? 0;
};

describe("enqueueDueRules", () => {
  it("should queue enabled metric and spike rules", async () => {
    const [metric, spike] = [
      await insertRule(),
      await insertRule({ kind: "issue_spike", threshold: 5 }),
    ];
    await enqueueDueRules({ boss, database, now });
    expect([await countQueued(metric), await countQueued(spike)]).toEqual([1, 1]);
  });

  it("should skip disabled rules, rules still muted and signal rules", async () => {
    const skipped = [
      await insertRule({ enabled: false }),
      await insertRule({ mutedUntil: new Date(now.getTime() + 60_000) }),
      await insertRule({ kind: "new_issue" }),
    ];
    await enqueueDueRules({ boss, database, now });
    expect(await Promise.all(skipped.map((ruleId) => countQueued(ruleId)))).toEqual([0, 0, 0]);
  });

  it("should queue a rule whose mute has expired", async () => {
    const rule = await insertRule({ mutedUntil: new Date(now.getTime() - 60_000) });
    await enqueueDueRules({ boss, database, now });
    expect(await countQueued(rule)).toBe(1);
  });

  it("should not pile up evaluations of a rule that is still waiting", async () => {
    const rule = await insertRule();
    await enqueueDueRules({ boss, database, now });
    await enqueueDueRules({ boss, database, now });
    expect(await countQueued(rule)).toBe(1);
  });
});
