import type { ClickhouseConnection, Row } from "../../../platform/clickhouse";
import type { IngestEnv } from "../../config";
import { Drainer, type PreparedRows } from "./drainer";
import type { QueueRedis } from "./types";

interface CreateDrainerParams {
  config: IngestEnv;
  connection: ClickhouseConnection;
  prepare?: (rows: Row[], signal: AbortSignal) => Promise<readonly PreparedRows[]>;
  prepareTimeoutMs?: number;
  redis: QueueRedis;
  tables: readonly string[];
}

export const createDrainer = (params: CreateDrainerParams) =>
  new Drainer({
    connection: params.connection,
    redis: params.redis,
    tables: params.tables,
    insertAttempts: params.config.INGEST_INSERT_ATTEMPTS,
    insertRetryBaseMs: params.config.INGEST_RETRY_BASE_MS,
    config: {
      batchMaxEntries: params.config.INGEST_BATCH_MAX_ENTRIES,
      batchMaxBytes: params.config.INGEST_BATCH_MAX_BYTES,
      retryBackoffMs: params.config.INGEST_RETRY_BACKOFF_MS,
      retryMaxBackoffMs: params.config.INGEST_RETRY_MAX_BACKOFF_MS,
      deadLetterAfterMs: params.config.INGEST_DEAD_LETTER_AFTER_MS,
      deadLetterLimit: params.config.INGEST_DEAD_LETTER_LIMIT,
      deadLetterMemoryRatio: params.config.INGEST_DEAD_LETTER_MEMORY_RATIO,
      outageBackoffMs: params.config.INGEST_OUTAGE_BACKOFF_MS,
      outageMaxBackoffMs: params.config.INGEST_OUTAGE_MAX_BACKOFF_MS,
      idleMs: params.config.INGEST_DRAIN_IDLE_MS,
      ...(params.prepareTimeoutMs === undefined
        ? {}
        : { prepareTimeoutMs: params.prepareTimeoutMs }),
    },
    ...(params.prepare ? { prepare: params.prepare } : {}),
  });
