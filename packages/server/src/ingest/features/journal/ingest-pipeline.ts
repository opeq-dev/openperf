import { join } from "node:path";

import type { ClickhouseConnection } from "../../../platform/clickhouse";
import { BufferedRateLimiter } from "../../../platform/http";
import { drainLeftoverQueues, type QueueRedis } from "../queue";
import {
  DEAD_LETTER_AFTER_MS,
  DEAD_LETTER_LIMIT,
  DRAIN_IDLE_MS,
  ERROR_MEMORY_LIMIT_RATIO,
  ERROR_QUEUE_LIMIT,
  EXPORT_LINGER_MS,
  EXPORT_MAX_BYTES,
  EXPORT_MIN_BYTES,
  JOURNAL_SEGMENT_BYTES,
  OUTAGE_BACKOFF_MS,
  OUTAGE_MAX_BACKOFF_MS,
  REQUEST_MAX_BYTES,
  RETRY_BACKOFF_MS,
  RETRY_MAX_BACKOFF_MS,
} from "./constants";
import { createClickhouseSink } from "./create-clickhouse-sink";
import { createQueueSink } from "./create-queue-sink";
import { JournalExporter } from "./journal-exporter";
import { type AppendParams, JournalWriter, type TableHandle } from "./journal-writer";
import { readJournalStats } from "./read-journal-stats";
import { readPendingBytes } from "./read-pending-bytes";
import type { LaneSink } from "./types";

interface IngestPipelineParams {
  connection?: ClickhouseConnection | undefined;
  drainIdleMs?: number | undefined;
  exportLingerMs?: number | undefined;
  exportMaxBytes?: number | undefined;
  idempotencyWindowMs: number;
  journalDir: string;
  journalMaxBytes: number;
  projectBytesPerMinute: number;
  redis: QueueRedis;
  writerId?: string | undefined;
}

interface RegisterExportOptions {
  deduplicate?: boolean | undefined;
}

const deriveExportMaxBytes = (journalMaxBytes: number) =>
  Math.min(EXPORT_MAX_BYTES, Math.max(EXPORT_MIN_BYTES, Math.floor(journalMaxBytes / 256)));

export class IngestPipeline {
  private readonly tables = new Set<string>();
  private readonly stored: string[] = [];
  private readonly queued: string[] = [];
  private readonly deduplicated = new Set<string>();
  private writer?: JournalWriter;
  private exporter?: JournalExporter;
  private leftovers?: ReturnType<typeof drainLeftoverQueues>;

  constructor(private readonly params: IngestPipelineParams) {}

  private assertNotStarted() {
    if (this.exporter) {
      throw new Error("Register tables before starting the exporter");
    }
  }

  private getWriter() {
    this.writer ??= new JournalWriter({
      directory: join(this.params.journalDir, this.params.writerId ?? "0"),
      maxBytes: this.params.journalMaxBytes,
      segmentBytes: JOURNAL_SEGMENT_BYTES,
      requestMaxBytes: REQUEST_MAX_BYTES,
      readBacklog: () =>
        readPendingBytes({
          directory: this.params.journalDir,
          tables: [...this.tables],
        }),
      quota: new BufferedRateLimiter({
        redis: this.params.redis,
        prefix: "ingest:quota",
        limit: this.params.projectBytesPerMinute,
        windowMs: 60_000,
      }),
    });

    return this.writer;
  }

  registerExport(table: string, options?: RegisterExportOptions) {
    this.assertNotStarted();
    this.tables.add(table);
    this.stored.push(table);

    if (options?.deduplicate !== false) {
      this.deduplicated.add(table);
    }
  }

  registerQueuedExport(table: string) {
    this.assertNotStarted();
    this.tables.add(table);
    this.queued.push(table);
  }

  register<Row>(
    table: string,
    serialize: (row: Row, projectId: string) => Record<string, unknown>,
  ): TableHandle<Row> {
    this.registerExport(table);

    return this.getWriter().register(table, serialize);
  }

  registerQueued<Row>(
    table: string,
    serialize: (row: Row, projectId: string) => Record<string, unknown>,
  ): TableHandle<Row> {
    this.registerQueuedExport(table);

    return this.getWriter().register(table, serialize);
  }

  append(params: AppendParams): Promise<void> {
    return this.getWriter().append(params);
  }

  startExporter() {
    if (this.exporter) {
      return;
    }

    const { connection, redis } = this.params;
    const sinks = new Map<string, LaneSink>();

    if (this.stored.length > 0 && !connection) {
      throw new Error("ClickHouse connection is required to export stored tables");
    }

    if (connection) {
      this.stored.forEach((table) => {
        sinks.set(table, createClickhouseSink({ connection, table }));
      });
    }

    this.queued.forEach((table) => {
      sinks.set(
        table,
        createQueueSink({
          table,
          redis,
          queueLimit: ERROR_QUEUE_LIMIT,
          memoryLimitRatio: ERROR_MEMORY_LIMIT_RATIO,
        }),
      );
    });

    this.exporter = new JournalExporter({
      directory: this.params.journalDir,
      idempotencyWindowMs: this.params.idempotencyWindowMs,
      sinks,
      deduplicated: this.deduplicated,
      config: {
        maxBytes: this.params.exportMaxBytes ?? deriveExportMaxBytes(this.params.journalMaxBytes),
        lingerMs: this.params.exportLingerMs ?? EXPORT_LINGER_MS,
        idleMs: this.params.drainIdleMs ?? DRAIN_IDLE_MS,
        outageBackoffMs: OUTAGE_BACKOFF_MS,
        outageMaxBackoffMs: OUTAGE_MAX_BACKOFF_MS,
        retryBackoffMs: RETRY_BACKOFF_MS,
        retryMaxBackoffMs: RETRY_MAX_BACKOFF_MS,
        deadLetterAfterMs: DEAD_LETTER_AFTER_MS,
        deadLetterLimit: DEAD_LETTER_LIMIT,
      },
    });
    this.exporter.start();

    if (connection && this.stored.length > 0) {
      this.leftovers = drainLeftoverQueues({
        connection,
        redis,
        tables: this.stored,
        idleMs: this.params.drainIdleMs,
      });
    }
  }

  async stop() {
    await this.exporter?.stop();
    await this.leftovers?.stop();
    await this.writer?.close();
  }

  stats() {
    return readJournalStats({
      directory: this.params.journalDir,
      tables: [...this.tables],
    });
  }
}
