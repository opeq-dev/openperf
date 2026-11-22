import { afterAll, describe, expect, it } from "vite-plus/test";

import { type AlertRule, alertRule } from "../../../platform/postgres";
import { createTestDatabase, insertTestProject } from "../../../testing";
import { claimRegressionCooldown } from "./claim-regression-cooldown";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

const now = new Date();

const createRule = async () => {
  const projectId = await insertTestProject(database);
  const [rule] = await database
    .insert(alertRule)
    .values({
      organizationId: projectId,
      projectId,
      name: "Regressions",
      kind: "error_count",
      comparison: "above",
      threshold: 1,
      windowMinutes: 15,
      cooldownMinutes: 60,
    })
    .returning();

  if (!rule) {
    throw new Error("Expected an alert rule");
  }

  return rule;
};

const claim = (rule: AlertRule, at: Date) =>
  database.transaction((transaction) =>
    claimRegressionCooldown({ transaction, rule, fingerprint: "checkout", now: at }),
  );

describe("claimRegressionCooldown", () => {
  it("should let one of two concurrent first claims win", async () => {
    const rule = await createRule();
    const { promise: held, resolve: release } = Promise.withResolvers<void>();
    const { promise: first, resolve: claimFirst } = Promise.withResolvers<boolean>();

    const holder = database.transaction(async (transaction) => {
      claimFirst(
        await claimRegressionCooldown({ transaction, rule, fingerprint: "checkout", now }),
      );
      await held;
    });

    await first;
    const second = claim(rule, now);
    await Bun.sleep(100);
    release();
    await holder;

    expect([await first, await second]).toStrictEqual([true, false]);
  });

  it("should refuse a claim inside the cooldown and allow one after it", async () => {
    const rule = await createRule();

    expect(await claim(rule, new Date(now.getTime() - 90 * 60_000))).toBe(true);
    expect(await claim(rule, new Date(now.getTime() - 60 * 60_000))).toBe(false);
    expect(await claim(rule, now)).toBe(true);
  });
});
