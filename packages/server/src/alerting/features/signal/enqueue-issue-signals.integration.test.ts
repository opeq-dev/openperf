import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { createBoss } from "../../../platform/postgres";
import { createTestDatabase } from "../../../testing";
import { alertQueues } from "../../libs/queue";
import { buildTestIssueSignal } from "../../libs/testing";
import { enqueueIssueSignals } from "./enqueue-issue-signals";

const { client, database } = createTestDatabase();
const boss = createBoss({ client });

beforeAll(() => boss.start());

afterAll(async () => {
  await boss.stop({ graceful: false });
  await client.close();
});

const findSignalJobs = (groupId: string) =>
  boss.findJobs(alertQueues.issueSignals, { data: { signals: [{ groupId }] } });

describe("enqueueIssueSignals", () => {
  it("should queue the signals as one job once the transaction commits", async () => {
    const signals = [
      buildTestIssueSignal({ groupId: crypto.randomUUID() }),
      buildTestIssueSignal({ groupId: crypto.randomUUID() }),
    ];

    await database.transaction((transaction) =>
      enqueueIssueSignals({ boss, signals, transaction }),
    );

    expect(await findSignalJobs(signals[0]?.groupId ?? "")).toMatchObject([{ data: { signals } }]);
  });

  it("should drop the job when the transaction rolls back", async () => {
    const signal = buildTestIssueSignal({ groupId: crypto.randomUUID() });

    await expect(
      database.transaction(async (transaction) => {
        await enqueueIssueSignals({ boss, signals: [signal], transaction });
        throw new Error("rolled back");
      }),
    ).rejects.toThrow("rolled back");

    expect(await findSignalJobs(signal.groupId)).toEqual([]);
  });
});
