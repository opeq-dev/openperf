import type { ClickhouseConnection, Row } from "../../../platform/clickhouse";
import {
  BATCH_MAX_BYTES,
  BATCH_MAX_ENTRIES,
  DEAD_LETTER_AFTER_MS,
  DEAD_LETTER_LIMIT,
  DEAD_LETTER_MEMORY_RATIO,
  DRAIN_IDLE_MS,
  INSERT_ATTEMPTS,
  OUTAGE_BACKOFF_MS,
  OUTAGE_MAX_BACKOFF_MS,
  RETRY_BACKOFF_MS,
  RETRY_BASE_MS,
  RETRY_MAX_BACKOFF_MS,
} from "./constants";
import { Drainer, type PreparedRows } from "./drainer";
import type { QueueRedis } from "./types";

interface CreateDrainerParams {
  connection: ClickhouseConnection;
  idleMs?: number | undefined;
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
    insertAttempts: INSERT_ATTEMPTS,
    insertRetryBaseMs: RETRY_BASE_MS,
    config: {
      batchMaxEntries: BATCH_MAX_ENTRIES,
      batchMaxBytes: BATCH_MAX_BYTES,
      retryBackoffMs: RETRY_BACKOFF_MS,
      retryMaxBackoffMs: RETRY_MAX_BACKOFF_MS,
      deadLetterAfterMs: DEAD_LETTER_AFTER_MS,
      deadLetterLimit: DEAD_LETTER_LIMIT,
      deadLetterMemoryRatio: DEAD_LETTER_MEMORY_RATIO,
      outageBackoffMs: OUTAGE_BACKOFF_MS,
      outageMaxBackoffMs: OUTAGE_MAX_BACKOFF_MS,
      idleMs: params.idleMs ?? DRAIN_IDLE_MS,
      ...(params.prepareTimeoutMs === undefined
        ? {}
        : { prepareTimeoutMs: params.prepareTimeoutMs }),
    },
    ...(params.prepare ? { prepare: params.prepare } : {}),
  });
