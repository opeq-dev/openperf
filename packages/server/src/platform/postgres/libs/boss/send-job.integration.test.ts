import { afterAll, describe, expect, it } from "bun:test";

import { createTestDatabase } from "../../../../testing";
import { createBoss } from "./create-boss";
import { sendJob } from "./send-job";

const { client, database } = createTestDatabase();
const boss = createBoss({ client });
const name = `send-job-${crypto.randomUUID()}`;

await boss.start();
await boss.createQueue(name);

afterAll(async () => {
  await boss.deleteQueue(name);
  await boss.stop({ graceful: false });
  await client.close();
});

describe("sendJob", () => {
  it("should send the job with its options", async () => {
    const key = crypto.randomUUID();

    await sendJob({ boss, name, data: { key }, options: { singletonKey: key } });

    expect(await boss.findJobs(name, { data: { key } })).toMatchObject([
      { data: { key }, singletonKey: key },
    ]);
  });

  it("should send the job only when the transaction commits", async () => {
    const [committed, rolledBack] = [crypto.randomUUID(), crypto.randomUUID()];

    await database.transaction((transaction) =>
      sendJob({ boss, name, data: { key: committed }, transaction }),
    );
    await expect(
      database.transaction(async (transaction) => {
        await sendJob({ boss, name, data: { key: rolledBack }, transaction });
        throw new Error("rolled back");
      }),
    ).rejects.toThrow("rolled back");

    expect(await boss.findJobs(name, { data: { key: committed } })).toHaveLength(1);
    expect(await boss.findJobs(name, { data: { key: rolledBack } })).toEqual([]);
  });
});
