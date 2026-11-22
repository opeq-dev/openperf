import { SQL } from "bun";
import { afterAll, describe, expect, it } from "vite-plus/test";

import { TEST_DATABASE_URL } from "../../../../testing";
import { createBoss } from "./create-boss";

const name = `openperf_boss_${crypto.randomUUID().replaceAll("-", "")}`;
const admin = new SQL(Object.assign(new URL(TEST_DATABASE_URL), { pathname: "/postgres" }).href);
const url = Object.assign(new URL(TEST_DATABASE_URL), { pathname: `/${name}` }).href;

await admin.unsafe(`CREATE DATABASE "${name}"`);

afterAll(async () => {
  await admin.unsafe(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`);
  await admin.close();
});

describe("createBoss", () => {
  it("should leave every pooled connection usable when two instances install the schema at once", async () => {
    const clients = [new SQL(url), new SQL(url)];
    const bosses = clients.map((client) => createBoss({ client }));
    await Promise.allSettled(bosses.map((boss) => boss.start()));
    const queries = await Promise.allSettled(
      clients.flatMap((client) => Array.from({ length: 20 }, () => client.unsafe("SELECT 1"))),
    );
    await Promise.allSettled(bosses.map((boss) => boss.stop({ graceful: false })));
    await Promise.all(clients.map((client) => client.close()));
    expect(queries.filter((query) => query.status === "rejected")).toEqual([]);
  });
});
