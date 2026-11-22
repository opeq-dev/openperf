import { appendBatch } from "./append-batch";
import { IngestProjectQuotaError } from "./ingest-project-quota-error";
import { IngestQueueFullError } from "./ingest-queue-full-error";
import { IngestQueueUnavailableError } from "./ingest-queue-unavailable-error";
import { IngestRequestTooLargeError } from "./ingest-request-too-large-error";
import type { QueueRedis } from "./types";

export interface AppendParams {
  batches: readonly TableBatch[];
  projectId: string;
}

export interface TableHandle<Row> {
  batch(rows: readonly Row[]): TableBatch;
  readonly table: string;
}

interface TableBatch {
  rows: readonly Record<string, unknown>[];
  table: string;
}

export class QueueWriter {
  private readonly tables = new Set<string>();

  constructor(
    private readonly params: {
      memoryLimitRatio: number;
      projectQuotaBytes: number;
      queueLimit: number;
      redis: QueueRedis;
      requestMaxBytes: number;
    },
  ) {}

  register<Row>(table: string, serialize: (row: Row) => Record<string, unknown>): TableHandle<Row> {
    this.tables.add(table);

    const batch = (rows: readonly Row[]): TableBatch => ({
      table,
      rows: rows.map((row) => serialize(row)),
    });

    return { table, batch };
  }

  async append({ batches, projectId }: AppendParams): Promise<void> {
    const enqueuedAt = Date.now();
    let bytes = 0;

    const serializeRow = (row: Record<string, unknown>) => {
      const text = JSON.stringify(row);
      bytes += Buffer.byteLength(text);

      if (bytes > this.params.requestMaxBytes) {
        throw new IngestRequestTooLargeError();
      }

      return text;
    };

    const items = batches
      .filter((batch) => batch.rows.length > 0)
      .map((batch) => {
        if (!this.tables.has(batch.table)) {
          throw new Error(`Table ${batch.table} is not registered`);
        }

        return {
          table: batch.table,
          entry: `{"enqueuedAt":${enqueuedAt},"rows":[${batch.rows.map((row) => serializeRow(row)).join(",")}]}`,
        };
      });

    if (items.length === 0) {
      return;
    }

    const { code, retryAfterMs } = await appendBatch({
      redis: this.params.redis,
      queueLimit: this.params.queueLimit,
      memoryLimitRatio: this.params.memoryLimitRatio,
      projectId,
      projectQuotaBytes: this.params.projectQuotaBytes,
      items,
    }).catch((error: unknown) => {
      throw error instanceof Error && error.message.startsWith("OOM")
        ? new IngestQueueFullError()
        : new IngestQueueUnavailableError({ cause: error });
    });

    if (code === -2) {
      throw new IngestProjectQuotaError(retryAfterMs);
    }

    if (code !== 0) {
      throw new IngestQueueFullError();
    }
  }
}
