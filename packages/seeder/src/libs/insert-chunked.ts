import {
  type ClickhouseConnection,
  type InsertBatch,
  insertWithRetry,
  type TableShape,
} from "@openperf/server/clickhouse";
import { cluster } from "radashi";

const INSERT_CHUNK = 20_000;
const insertPolicy = { attempts: 6, baseDelayMs: 500 };
const INTER_CHUNK_PAUSE_MS = 25;

interface InsertChunkedParams {
  connection: ClickhouseConnection;
  rows: readonly Record<string, unknown>[];
  shape: TableShape;
  table: string;
  token: string;
}

export const insertChunked = async (params: InsertChunkedParams): Promise<number> => {
  for (const [index, chunk] of cluster(params.rows, INSERT_CHUNK).entries()) {
    if (index > 0) {
      await Bun.sleep(INTER_CHUNK_PAUSE_MS);
    }

    const batch: InsertBatch = {
      table: params.table,
      columns: await params.shape.columnsFor(params.table, chunk),
      rows: chunk,
      deduplicationToken: `${params.token}:${params.table}:${index}`,
    };

    await insertWithRetry({
      connection: params.connection,
      batch,
      policy: insertPolicy,
    }).catch((cause: unknown) => {
      throw new Error(
        `Insert into ${params.table} failed; ${params.rows.length - index * INSERT_CHUNK} row(s) not written`,
        { cause },
      );
    });
  }

  return params.rows.length;
};
