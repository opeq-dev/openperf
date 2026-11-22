import { SQL } from "bun";
import { afterAll, describe, expect, it } from "vite-plus/test";

import { TEST_DATABASE_URL } from "../../../../testing";
import { recordLogs } from "../../../logging/libs/testing";
import { createBoss } from "./create-boss";
import { ensureQueues } from "./ensure-queues";

const name = `openperf_queues_${crypto.randomUUID().replaceAll("-", "")}`;
const admin = new SQL(Object.assign(new URL(TEST_DATABASE_URL), { pathname: "/postgres" }).href);
const client = new SQL(Object.assign(new URL(TEST_DATABASE_URL), { pathname: `/${name}` }).href);

await admin.unsafe(`CREATE DATABASE "${name}"`);

const boss = createBoss({ client });
await boss.start();

afterAll(async () => {
  await boss.stop({ graceful: false });
  await client.close();
  await admin.unsafe(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`);
  await admin.close();
});

describe("ensureQueues", () => {
  it("should create a missing queue with its options", async () => {
    await ensureQueues({ boss, queues: { created: { policy: "singleton", retryLimit: 2 } } });

    expect(await boss.getQueue("created")).toMatchObject({ policy: "singleton", retryLimit: 2 });
  });

  it("should apply changed options to a queue that already exists", async () => {
    await ensureQueues({ boss, queues: { updated: { retryLimit: 1, expireInSeconds: 60 } } });
    await ensureQueues({ boss, queues: { updated: { retryLimit: 5, expireInSeconds: 90 } } });

    expect(await boss.getQueue("updated")).toMatchObject({ retryLimit: 5, expireInSeconds: 90 });
  });

  it("should warn and keep the stored policy when the code asks for another one", async () => {
    const readLogs = recordLogs();
    await ensureQueues({ boss, queues: { stable: { policy: "singleton", retryLimit: 1 } } });
    await ensureQueues({ boss, queues: { stable: { policy: "stately", retryLimit: 3 } } });

    expect(await boss.getQueue("stable")).toMatchObject({ policy: "singleton", retryLimit: 3 });
    expect(readLogs()).toContainEqual(
      expect.objectContaining({ queue: "stable", policy: "singleton", expected: "stately" }),
    );
  });
});
