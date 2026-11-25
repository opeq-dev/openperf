import { afterEach, describe, expect, it, vi } from "bun:test";

import { runClickhouseMigrations } from "./run-clickhouse-migrations";

const spawnScript = (script: string) => {
  const spawn = Bun.spawn;
  return vi
    .spyOn(Bun, "spawn")
    .mockImplementation(() => spawn(["sh", "-c", script], { stdout: "pipe", stderr: "pipe" }));
};

const migrate = (url: string) =>
  runClickhouseMigrations({
    url,
    username: "user@ops",
    password: "p:ss/w#rd",
    database: "openperf",
  });

describe("runClickhouseMigrations", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    {
      url: "https://clickhouse.example.com:8443",
      databaseUrl:
        "clickhouse+https://user%40ops:p%3Ass%2Fw%23rd@clickhouse.example.com:8443/openperf?async_insert=0&secure=true",
    },
    {
      url: "http://localhost:8123",
      databaseUrl:
        "clickhouse+http://user%40ops:p%3Ass%2Fw%23rd@localhost:8123/openperf?async_insert=0",
    },
  ])(
    "should pass an encoded database URL to dbmate when the URL is $url",
    async ({ url, databaseUrl }) => {
      const spawn = spawnScript("exit 0");
      await migrate(url);
      expect(spawn.mock.lastCall?.[1]?.env).toEqual({ DATABASE_URL: databaseUrl });
    },
  );

  it("should run the given dbmate binary on the given migrations directory", async () => {
    const spawn = spawnScript("exit 0");
    await runClickhouseMigrations({
      url: "http://localhost:8123",
      username: "user",
      password: "password",
      database: "openperf",
      binary: "/app/dbmate",
      directory: "/app/migrations",
    });
    expect(spawn.mock.lastCall?.[0]).toEqual([
      "/app/dbmate",
      "--migrations-dir",
      "/app/migrations",
      "--no-dump-schema",
      "migrate",
    ]);
  });

  it("should return the dbmate output instead of printing it", async () => {
    spawnScript("echo 'Applied: 001_create_logs.sql'");
    expect(await migrate("http://localhost:8123")).toBe("Applied: 001_create_logs.sql");
  });

  it("should throw with the dbmate error when dbmate exits with a non-zero code", async () => {
    spawnScript("echo 'Error: table exists' >&2; exit 1");
    await expect(migrate("http://localhost:8123")).rejects.toThrow(
      "dbmate exited with code 1: Error: table exists",
    );
  });
});
