import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import type { ClickhouseConfig } from "./clickhouse-connection";

interface ExecuteQueryParams extends Pick<
  ClickhouseConfig,
  "database" | "password" | "url" | "username"
> {
  params?: Record<string, string>;
  query: string;
}

interface RunClickhouseMigrationsParams extends Pick<
  ClickhouseConfig,
  "database" | "password" | "url" | "username"
> {
  directory?: string | undefined;
}

const CREATE_MIGRATIONS_TABLE = `
CREATE TABLE IF NOT EXISTS schema_migrations (
  version String,
  ts DateTime DEFAULT now(),
  applied UInt8 DEFAULT 1
)
ENGINE = ReplacingMergeTree(ts)
PRIMARY KEY version
ORDER BY version
`;

const SELECT_APPLIED_VERSIONS =
  "SELECT version FROM schema_migrations FINAL WHERE applied = 1 FORMAT TabSeparated";

const VERSION_PATTERN = /^(\d+)_.*\.sql$/u;

const parseUpSql = (file: string, content: string) => {
  const normalized = content.replaceAll("\r\n", "\n");
  const start = normalized.search(/^--\s*migrate:up\b/mu);

  if (start === -1) {
    throw new Error(`ClickHouse migration ${file} is missing a -- migrate:up directive`);
  }

  const afterUp = normalized.slice(start);
  const upLineEnd = afterUp.indexOf("\n");
  const body = upLineEnd === -1 ? "" : afterUp.slice(upLineEnd + 1);
  const downStart = body.search(/^--\s*migrate:down\b/mu);
  const sql = (downStart === -1 ? body : body.slice(0, downStart)).trim();

  if (sql === "") {
    throw new Error(`ClickHouse migration ${file} has an empty -- migrate:up section`);
  }

  return sql;
};

const executeQuery = async ({
  url,
  username,
  password,
  database,
  query,
  params = {},
}: ExecuteQueryParams) => {
  const endpoint = new URL(url);
  const search = new URLSearchParams({ database, async_insert: "0" });

  Object.entries(params).forEach(([key, value]) => {
    search.set(`param_${key}`, value);
  });

  endpoint.search = search.toString();

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "x-clickhouse-user": username,
      "x-clickhouse-key": password,
    },
    body: query,
  });
  const text = (await response.text()).trim();

  if (!response.ok) {
    throw new Error(text || `ClickHouse responded with status ${response.status}`);
  }

  return text;
};

const readMigrations = async (directory: string) => {
  const files = (await readdir(directory)).filter((name) => name.endsWith(".sql")).toSorted();

  return Promise.all(
    files.map(async (file) => {
      const match = VERSION_PATTERN.exec(file);

      if (!match?.[1]) {
        throw new Error(`ClickHouse migration ${file} must start with a numeric version prefix`);
      }

      return {
        file,
        version: match[1],
        sql: parseUpSql(file, await readFile(join(directory, file), "utf8")),
      };
    }),
  );
};

export const runClickhouseMigrations = async ({
  url,
  username,
  password,
  database,
  directory = fileURLToPath(new URL("migrations", import.meta.url)),
}: RunClickhouseMigrationsParams) => {
  const connection = { url, username, password, database };

  await executeQuery({ ...connection, query: CREATE_MIGRATIONS_TABLE });

  const applied = new Set(
    (await executeQuery({ ...connection, query: SELECT_APPLIED_VERSIONS }))
      .split("\n")
      .filter((version) => version !== ""),
  );
  const pending = (await readMigrations(directory)).filter(
    (migration) => !applied.has(migration.version),
  );
  const lines: string[] = [];

  for (const migration of pending) {
    try {
      await executeQuery({ ...connection, query: migration.sql });
      await executeQuery({
        ...connection,
        query: "INSERT INTO schema_migrations (version) VALUES ({version:String})",
        params: { version: migration.version },
      });
      lines.push(`Applied: ${migration.file}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`ClickHouse migration ${migration.file} failed: ${message}`, {
        cause: error,
      });
    }
  }

  return lines.join("\n");
};
