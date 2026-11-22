import { inArray } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vite-plus/test";

import { alertEvent, alertRule, alertState } from "../../../platform/postgres";
import { createTestDatabase, insertTestProject } from "../../../testing";
import { cleanAlertData } from "./clean-alert-data";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

const now = new Date("2020-03-01T00:00:00.000Z");

const daysBefore = (days: number) => new Date(now.getTime() - days * 86_400_000);

const insertRule = async () => {
  const projectId = await insertTestProject(database);
  const [rule] = await database
    .insert(alertRule)
    .values({ organizationId: projectId, projectId, name: "Spikes", kind: "issue_spike" })
    .returning({ id: alertRule.id });

  if (!rule) {
    throw new Error("Expected an alert rule");
  }

  return { projectId, ruleId: rule.id };
};

const insertEvent = async (createdAt: Date) => {
  const { projectId, ruleId } = await insertRule();
  const [event] = await database
    .insert(alertEvent)
    .values({
      organizationId: projectId,
      projectId,
      ruleId,
      type: "spike",
      dedupeKey: crypto.randomUUID(),
      createdAt,
      snapshot: {
        ruleName: "Spikes",
        kind: "issue_spike",
        projectId,
        projectName: null,
        environments: [],
        value: 5,
        threshold: 3,
        comparison: null,
        windowMinutes: 15,
        group: null,
      },
    })
    .returning({ id: alertEvent.id });

  return event?.id ?? "";
};

interface InsertStateParams {
  lastEvaluatedAt: Date;
  phase: "firing" | "ok";
  subject: string;
}

const insertState = async (params: InsertStateParams) => {
  const { ruleId } = await insertRule();
  await database.insert(alertState).values({ ruleId, ...params });

  return ruleId;
};

const clean = () => cleanAlertData({ database, now, retentionDays: 30 });

describe("cleanAlertData", () => {
  it("should delete alert events older than the retention and keep recent ones", async () => {
    const expired = await insertEvent(daysBefore(31));
    const recent = await insertEvent(daysBefore(29));
    await clean();
    const left = await database
      .select({ id: alertEvent.id })
      .from(alertEvent)
      .where(inArray(alertEvent.id, [expired, recent]));
    expect(left).toEqual([{ id: recent }]);
  });

  it("should forget idle spike subjects but keep firing ones and the rule state", async () => {
    const idle = await insertState({
      subject: "calm",
      phase: "ok",
      lastEvaluatedAt: daysBefore(3),
    });
    const fresh = await insertState({
      subject: "calm",
      phase: "ok",
      lastEvaluatedAt: daysBefore(1),
    });
    const firing = await insertState({
      subject: "busy",
      phase: "firing",
      lastEvaluatedAt: daysBefore(3),
    });
    const metric = await insertState({ subject: "", phase: "ok", lastEvaluatedAt: daysBefore(3) });
    await clean();
    const left = await database
      .select({ ruleId: alertState.ruleId })
      .from(alertState)
      .where(inArray(alertState.ruleId, [idle, fresh, firing, metric]));
    expect(left.map((row) => row.ruleId).toSorted()).toEqual([fresh, firing, metric].toSorted());
  });
});
