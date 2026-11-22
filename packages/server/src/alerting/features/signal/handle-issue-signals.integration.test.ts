import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";

import type { IssueSignal } from "../../../errors";
import { alertEvent, type AlertRule, createBoss, errorGroup } from "../../../platform/postgres";
import { createTestDatabase } from "../../../testing";
import { insertTestAlertRule } from "../../libs/testing";
import { MAX_ISSUE_EVENTS_PER_HOUR } from "./constants";
import { handleIssueSignals } from "./handle-issue-signals";

const { client, database } = createTestDatabase();
const boss = createBoss({ client });

beforeAll(() => boss.start());

afterAll(async () => {
  await boss.stop({ graceful: false });
  await client.close();
});

const now = new Date();

const minutesFromNow = (minutes: number) => new Date(now.getTime() + minutes * 60_000);

const insertSignal = async (
  rule: AlertRule,
  kind: IssueSignal["kind"] = "new",
): Promise<IssueSignal> => {
  const fingerprint = crypto.randomUUID();
  const [group] = await database
    .insert(errorGroup)
    .values({
      projectId: rule.projectId,
      fingerprint,
      type: "TypeError",
      message: "boom",
      level: "error",
      platform: "browser",
      status: "unresolved",
      firstSeenAt: now,
    })
    .returning({ id: errorGroup.id });

  return {
    kind,
    projectId: rule.projectId,
    groupId: group?.id ?? "",
    fingerprint,
    environments: ["prod"],
    changedAt: now.toISOString(),
  };
};

const handle = (signals: IssueSignal[], at = now) =>
  handleIssueSignals({ boss, database, signals, now: at });

interface InsertEventsParams {
  count: number;
  rule: AlertRule;
  values?: Partial<typeof alertEvent.$inferInsert>;
}

const insertEvents = ({ count, rule, values }: InsertEventsParams) =>
  database.insert(alertEvent).values(
    Array.from({ length: count }, () => ({
      organizationId: rule.organizationId,
      projectId: rule.projectId,
      ruleId: rule.id,
      type: "new" as const,
      dedupeKey: crypto.randomUUID(),
      snapshot: {
        ruleName: rule.name,
        kind: rule.kind,
        projectId: rule.projectId,
        projectName: "Storefront",
        environments: [],
        value: null,
        threshold: null,
        comparison: null,
        windowMinutes: null,
        group: null,
      },
      ...values,
    })),
  );

describe("handleIssueSignals", () => {
  it("should create one new issue event per group when the signal is retried", async () => {
    const rule = await insertTestAlertRule(database, { kind: "new_issue" });
    const signal = await insertSignal(rule);

    expect(await handle([signal])).toBe(1);
    expect(await handle([signal])).toBe(0);
    expect(
      await database.select().from(alertEvent).where(eq(alertEvent.ruleId, rule.id)),
    ).toHaveLength(1);
  });

  it("should suppress a regression inside the cooldown and alert after it", async () => {
    const rule = await insertTestAlertRule(database, { kind: "regression", cooldownMinutes: 60 });
    const signal = await insertSignal(rule, "regressed");
    const regressAt = (minutes: number) =>
      handle(
        [{ ...signal, changedAt: minutesFromNow(minutes).toISOString() }],
        minutesFromNow(minutes),
      );

    expect(await regressAt(0)).toBe(1);
    expect(await regressAt(30)).toBe(0);
    expect(await regressAt(61)).toBe(1);
  });

  it("should cap issue events per hour counting only new and regressed events of the last hour", async () => {
    const rule = await insertTestAlertRule(database, { kind: "new_issue" });
    await insertEvents({ rule, count: MAX_ISSUE_EVENTS_PER_HOUR - 1 });
    await insertEvents({ rule, count: 5, values: { createdAt: minutesFromNow(-61) } });
    await insertEvents({ rule, count: 5, values: { type: "firing" } });

    expect(await handle([await insertSignal(rule), await insertSignal(rule)])).toBe(1);
  });

  it.each([
    { name: "a disabled rule", values: { enabled: false }, expected: 0 },
    { name: "a muted rule", values: { mutedUntil: minutesFromNow(60) }, expected: 0 },
    {
      name: "a rule whose mute has expired",
      values: { mutedUntil: minutesFromNow(-1) },
      expected: 1,
    },
  ])("should create $expected events for $name", async ({ values, expected }) => {
    const rule = await insertTestAlertRule(database, { kind: "new_issue", ...values });

    expect(await handle([await insertSignal(rule)])).toBe(expected);
  });
});
