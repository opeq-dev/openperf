import { describe, expect, it } from "bun:test";

import { createFakeBoss } from "../testing";
import { auditQueueOptions, auditQueues } from "./constants";
import { scheduleAuditQueues } from "./schedule-audit-queues";

describe("scheduleAuditQueues", () => {
  it("should create the audit queues and schedule the maintenance", async () => {
    const { boss, createQueue, schedule } = createFakeBoss();

    await scheduleAuditQueues(boss);

    expect(createQueue.mock.calls.toSorted(([a], [b]) => a.localeCompare(b))).toEqual(
      Object.entries(auditQueueOptions).toSorted(([a], [b]) => a.localeCompare(b)),
    );
    expect(schedule.mock.calls).toEqual([[auditQueues.maintenance, "30 3 * * *"]]);
  });
});
