import { afterAll, describe, expect, it } from "bun:test";

import { createIsolatedBoss } from "../testing";
import { auditQueueOptions, auditQueues } from "./constants";
import { scheduleAuditQueues } from "./schedule-audit-queues";

const { boss, close } = await createIsolatedBoss();

afterAll(() => close());

describe("scheduleAuditQueues", () => {
  it("should create the audit queues and schedule the maintenance", async () => {
    await scheduleAuditQueues(boss);

    expect((await boss.getQueues()).map((queue) => queue.name).toSorted()).toEqual(
      Object.keys(auditQueueOptions).toSorted(),
    );
    expect((await boss.getSchedules()).map((schedule) => schedule.name).toSorted()).toEqual([
      auditQueues.maintenance,
    ]);
  });
});
