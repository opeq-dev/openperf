import { fileURLToPath } from "node:url";

import { resolveBinary } from "dbmate";

import type { ClickhouseConfig } from "./clickhouse-connection";

interface RunClickhouseMigrationsParams extends Pick<
  ClickhouseConfig,
  "database" | "password" | "url" | "username"
> {
  binary?: string | undefined;
  directory?: string | undefined;
}

export const runClickhouseMigrations = async ({
  url,
  username,
  password,
  database,
  binary = resolveBinary(),
  directory = fileURLToPath(new URL("migrations", import.meta.url)),
}: RunClickhouseMigrationsParams) => {
  const { protocol, host } = new URL(url);
  const secure = protocol === "https:";

  const migration = Bun.spawn(
    [binary, "--migrations-dir", directory, "--no-dump-schema", "migrate"],
    {
      env: {
        DATABASE_URL: `clickhouse+${secure ? "https" : "http"}://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${host}/${database}?${new URLSearchParams({ async_insert: "0", ...(secure ? { secure: "true" } : {}) })}`,
      },
      stdout: "pipe",
      stderr: "pipe",
    },
  );
  const [exitCode, output, errors] = await Promise.all([
    migration.exited,
    new Response(migration.stdout).text(),
    new Response(migration.stderr).text(),
  ]);

  if (exitCode !== 0) {
    throw new Error(
      `ClickHouse migrations failed: dbmate exited with code ${exitCode}: ${errors.trim()}`,
    );
  }

  return output.trim();
};
