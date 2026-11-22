import type { ClickhouseConnection } from "../../../platform/clickhouse";
import type { IngestEnv } from "../../config";
import { createDrainer } from "./create-drainer";
import type { Drainer } from "./drainer";
import { type AppendParams, QueueWriter, type TableHandle } from "./queue-writer";
import type { QueueRedis } from "./types";

export class IngestPipeline {
  private readonly writer: QueueWriter;
  private readonly drained = new Set<string>();
  private drainer?: Drainer;

  constructor(
    private readonly params: {
      config: IngestEnv;
      connection: ClickhouseConnection;
      redis: QueueRedis;
    },
  ) {
    this.writer = new QueueWriter({
      redis: params.redis,
      queueLimit: params.config.INGEST_QUEUE_LIMIT,
      requestMaxBytes: params.config.INGEST_REQUEST_MAX_BYTES,
      memoryLimitRatio: params.config.INGEST_MEMORY_LIMIT_RATIO,
      projectQuotaBytes: params.config.INGEST_PROJECT_BYTES_PER_MINUTE,
    });
  }

  register<Row>(table: string, serialize: (row: Row) => Record<string, unknown>): TableHandle<Row> {
    const handle = this.registerUndrained(table, serialize);
    this.drained.add(table);
    return handle;
  }

  registerUndrained<Row>(
    table: string,
    serialize: (row: Row) => Record<string, unknown>,
  ): TableHandle<Row> {
    if (this.drainer) {
      throw new Error("Register tables before starting the pipeline");
    }

    return this.writer.register(table, serialize);
  }

  append(params: AppendParams): Promise<void> {
    return this.writer.append(params);
  }

  start() {
    if (this.drainer) {
      return;
    }

    this.drainer = createDrainer({ ...this.params, tables: [...this.drained] });
    this.drainer.start();
  }

  async stop() {
    await this.drainer?.stop();
  }

  stats() {
    if (!this.drainer) {
      throw new Error("Start the pipeline before reading its stats");
    }

    return this.drainer.stats();
  }
}
