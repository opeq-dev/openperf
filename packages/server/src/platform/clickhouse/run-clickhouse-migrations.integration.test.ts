import { afterAll, describe, expect, it } from "bun:test";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

import {
  createTestClickhouse,
  TEST_CLICKHOUSE_PASSWORD,
  TEST_CLICKHOUSE_URL,
  TEST_CLICKHOUSE_USER,
} from "../../testing";
import { runClickhouseMigrations } from "./run-clickhouse-migrations";

const database = `openperf_test_ch_mig_${crypto.randomUUID().replaceAll("-", "_")}`;
const admin = createTestClickhouse("default");
await admin.command(`CREATE DATABASE ${database}`);
const connection = createTestClickhouse(database);

afterAll(async () => {
  await connection.close();
  await admin.command(`DROP DATABASE IF EXISTS ${database} SYNC`);
  await admin.close();
});

const migrate = () =>
  runClickhouseMigrations({
    url: TEST_CLICKHOUSE_URL,
    username: TEST_CLICKHOUSE_USER,
    password: TEST_CLICKHOUSE_PASSWORD,
    database,
  });

describe("runClickhouseMigrations", () => {
  it("should apply every migration once and skip all of them on the second run", async () => {
    const migrationCount = readdirSync(
      fileURLToPath(new URL("migrations", import.meta.url)),
    ).filter((file) => file.endsWith(".sql")).length;

    const first = await migrate();
    const second = await migrate();
    const recorded = await connection.read<{ count: string }>(
      "SELECT count() AS count FROM schema_migrations FINAL WHERE applied = 1",
    );

    expect(first.split("\n")).toHaveLength(migrationCount);
    expect(second).toBe("");
    expect(Number(recorded[0]?.count)).toBe(migrationCount);
  });
});
