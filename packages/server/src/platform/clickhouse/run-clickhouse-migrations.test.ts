import { afterEach, describe, expect, it, vi } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { runClickhouseMigrations } from "./run-clickhouse-migrations";

const tempDirs: string[] = [];

const createMigrationsDir = (files: Record<string, string>) => {
  const directory = mkdtempSync(join(tmpdir(), "openperf-ch-migrations-"));
  tempDirs.push(directory);
  Object.entries(files).forEach(([name, content]) => {
    writeFileSync(join(directory, name), content);
  });
  return directory;
};

const readHref = (input: RequestInfo | URL) => {
  if (input instanceof URL) {
    return input.href;
  }

  return typeof input === "string" ? input : input.url;
};

const mockFetch = (handler: (url: URL, init: RequestInit | undefined) => Response) => {
  return vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(
      Object.assign(
        (input: RequestInfo | URL, init?: RequestInit) =>
          Promise.resolve(handler(new URL(readHref(input)), init)),
        { preconnect: globalThis.fetch.preconnect },
      ),
    );
};

afterEach(() => {
  vi.restoreAllMocks();
  tempDirs.splice(0).forEach((dir) => rmSync(dir, { recursive: true, force: true }));
});

describe("runClickhouseMigrations", () => {
  it("should apply only pending migrations in version order with auth headers and async_insert disabled", async () => {
    const directory = createMigrationsDir({
      "002_create_spans.sql":
        "-- migrate:up\nCREATE TABLE spans (id String);\n-- migrate:down\nDROP TABLE spans;\n",
      "001_create_logs.sql": "-- migrate:up\nCREATE TABLE logs (id String);\n-- migrate:down\n",
      "README.md": "ignored",
    });
    const requests: { body: string; headers: Headers; url: URL }[] = [];

    mockFetch((url, init) => {
      const body = typeof init?.body === "string" ? init.body : "";
      requests.push({ url, headers: new Headers(init?.headers), body });

      return new Response(body.startsWith("SELECT version FROM schema_migrations") ? "001\n" : "", {
        status: 200,
      });
    });

    const output = await runClickhouseMigrations({
      url: "https://clickhouse.example.com:8443",
      username: "user@ops",
      password: "p:ss/w#rd",
      database: "openperf",
      directory,
    });

    expect(output).toBe("Applied: 002_create_spans.sql");
    expect(requests.map((request) => request.body)).toEqual([
      expect.stringContaining("CREATE TABLE IF NOT EXISTS schema_migrations"),
      "SELECT version FROM schema_migrations FINAL WHERE applied = 1 FORMAT TabSeparated",
      "CREATE TABLE spans (id String);",
      "INSERT INTO schema_migrations (version) VALUES ({version:String})",
    ]);
    expect(requests[2]?.url.searchParams.get("database")).toBe("openperf");
    expect(requests[2]?.url.searchParams.get("async_insert")).toBe("0");
    expect(requests[2]?.headers.get("x-clickhouse-user")).toBe("user@ops");
    expect(requests[2]?.headers.get("x-clickhouse-key")).toBe("p:ss/w#rd");
    expect(requests[3]?.url.searchParams.get("param_version")).toBe("002");
  });

  it("should report the failing migration file and ClickHouse error", async () => {
    const directory = createMigrationsDir({
      "001_broken.sql": "-- migrate:up\nBROKEN SQL;\n-- migrate:down\n",
    });

    mockFetch((_url, init) => {
      if (init?.body === "BROKEN SQL;") {
        return new Response("Code: 62. Syntax error", { status: 400 });
      }

      return new Response("", { status: 200 });
    });

    await expect(
      runClickhouseMigrations({
        url: "http://localhost:8123",
        username: "user",
        password: "password",
        database: "openperf",
        directory,
      }),
    ).rejects.toThrow("ClickHouse migration 001_broken.sql failed: Code: 62. Syntax error");
  });

  it.each([
    {
      name: "missing a numeric version prefix",
      files: { "create_logs.sql": "-- migrate:up\nSELECT 1;" },
      error: "must start with a numeric version prefix",
    },
    {
      name: "missing a migrate:up directive",
      files: { "001_logs.sql": "SELECT 1;" },
      error: "missing a -- migrate:up directive",
    },
    {
      name: "having an empty migrate:up section",
      files: { "001_logs.sql": "-- migrate:up\n\n-- migrate:down\nDROP TABLE logs;" },
      error: "empty -- migrate:up section",
    },
  ])("should reject a migration $name", async ({ files, error }) => {
    const directory = createMigrationsDir(files);
    mockFetch(() => new Response("", { status: 200 }));

    await expect(
      runClickhouseMigrations({
        url: "http://localhost:8123",
        username: "user",
        password: "password",
        database: "openperf",
        directory,
      }),
    ).rejects.toThrow(error);
  });
});
