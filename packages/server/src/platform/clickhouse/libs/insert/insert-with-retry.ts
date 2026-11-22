import { absoluteJitter, retry } from "radashi";

import type { ClickhouseConnection } from "../../clickhouse-connection";
import { isTransientInsertError } from "./is-transient-insert-error";

export interface InsertBatch {
  columns: readonly string[];
  deduplicationToken?: string | undefined;
  rows: readonly Record<string, unknown>[];
  table: string;
}

interface InsertRetryPolicy {
  attempts: number;
  baseDelayMs: number;
}

const withJitter = (delayMs: number) => absoluteJitter(delayMs * 1.5, delayMs * 0.5);

interface InsertWithRetryParams {
  batch: InsertBatch;
  connection: Pick<ClickhouseConnection, "insert">;
  policy: InsertRetryPolicy;
  signal?: AbortSignal | undefined;
}

export const insertWithRetry = ({
  connection,
  batch,
  policy,
  signal,
}: InsertWithRetryParams): Promise<void> =>
  retry(
    {
      times: policy.attempts,
      backoff: (attempt) => withJitter(policy.baseDelayMs * 2 ** (attempt - 1)),
      ...(signal ? { signal } : {}),
    },
    async (exit) => {
      signal?.throwIfAborted();

      try {
        await connection.insert({
          table: batch.table,
          columns: batch.columns,
          values: batch.rows,
          deduplicationToken: batch.deduplicationToken,
          signal,
        });
      } catch (error) {
        if (!isTransientInsertError(error)) {
          exit(error);
        }

        throw error;
      }
    },
  );
