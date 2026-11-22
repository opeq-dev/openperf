import { fileURLToPath } from "node:url";

export const TOOL_DIRECTORY = fileURLToPath(new URL("..", import.meta.url));

export const COMPOSE_FILE = fileURLToPath(new URL("../compose.yaml", import.meta.url));

export const ARTIFACTS_DIRECTORY = fileURLToPath(new URL("../.artifacts", import.meta.url));

export const K6_INGEST_SCRIPT = fileURLToPath(new URL("./k6/ingest.ts", import.meta.url));

export const K6_API_SCRIPT = fileURLToPath(new URL("./k6/api.ts", import.meta.url));

export const SEEDER_CLI = fileURLToPath(
  new URL("../../../packages/seeder/src/cli.ts", import.meta.url),
);

export const STACK_INGEST_URL = "http://localhost:15100";

export const STACK_API_URL = "http://localhost:15000";

export const STACK_WORKER_ERRORS_URL = "http://localhost:15400";

export const STACK_DASHBOARD_ORIGIN = "http://localhost:14300";

export const STACK_DATABASE_URL = "postgresql://openperf:openperf@localhost:15432/openperf";

export const STACK_CLICKHOUSE = {
  url: "http://localhost:15123",
  database: "openperf",
  user: "openperf",
  password: "openperf",
};

export const RUN_ATTRIBUTE = "load.run";

export const ITEM_ATTRIBUTE = "load.item";

export const QUEUE_POLL_MS = 1000;

export const DRAIN_TIMEOUT_MS = 60_000;

export const LAG_LIMIT_MS = 5000;

export const SEED_DAYS = 7;

export const SEED_VOLUME = 3;

export const LARGE_TRACE_NAME = "load large trace";

export const LARGE_TRACE_CHUNK_SPANS = 500;
