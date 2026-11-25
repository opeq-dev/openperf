import {
  type ClickHouseClient,
  ClickHouseLogLevel,
  createClient,
  parseError,
} from "@clickhouse/client";
import { Semaphore } from "radashi";

export interface ClickhouseConfig {
  database: string;
  limits: ClickhouseLimits;
  password: string;
  url: string;
  username: string;
}

export type QueryParameters = Record<string, unknown>;

export type Row = Record<string, unknown>;

interface ClickhouseLimits {
  externalGroupByBytes: number;
  externalSortBytes: number;
  maxConcurrentReads?: number | undefined;
  maxExecutionTime: number;
  maxMemoryUsage: number;
}

interface InsertJsonLinesParams {
  body: Uint8Array;
  deduplicationToken: string;
  signal: AbortSignal;
  table: string;
}

interface InsertParams {
  background?: boolean | undefined;
  columns: readonly string[];
  deduplicationToken?: string | undefined;
  signal?: AbortSignal | undefined;
  table: string;
  values: readonly Row[];
}

export class ClickhouseConnection {
  private readonly client: ClickHouseClient;
  private readonly reads: Semaphore | undefined;

  constructor(private readonly config: ClickhouseConfig) {
    this.client = createClient({
      url: config.url,
      database: config.database,
      username: config.username,
      password: config.password,
      compression: { request: true },
      log: { level: ClickHouseLogLevel.OFF },
      clickhouse_settings: {
        date_time_input_format: "best_effort",
        date_time_output_format: "iso",
        max_bytes_before_external_group_by: String(config.limits.externalGroupByBytes),
        max_bytes_before_external_sort: String(config.limits.externalSortBytes),
        max_memory_usage: String(config.limits.maxMemoryUsage),
        max_execution_time: config.limits.maxExecutionTime,
      },
    });
    this.reads = config.limits.maxConcurrentReads
      ? new Semaphore(config.limits.maxConcurrentReads)
      : undefined;
  }

  async close() {
    await this.client.close();
  }

  async ping(signal: AbortSignal) {
    const result = await this.client.ping({ select: true, abort_signal: signal });

    if (!result.success) {
      throw new Error("ClickHouse health check failed");
    }
  }

  async command(query: string, parameters?: QueryParameters) {
    await this.client.command({
      query,
      ...(parameters ? { query_params: parameters } : {}),
    });
  }

  async read<T extends Row = Row>(sql: string, parameters?: QueryParameters): Promise<T[]> {
    const permit = await this.reads?.acquire();

    try {
      const query = { query: sql, ...(parameters ? { query_params: parameters } : {}) };
      const result = await this.client.query(query);
      return (await result.json<T>()).data;
    } finally {
      permit?.release();
    }
  }

  async insert({
    table,
    columns,
    values,
    deduplicationToken,
    signal,
    background,
  }: InsertParams): Promise<void> {
    const [first, ...rest] = columns;

    if (first === undefined) {
      return;
    }

    await this.client.insert({
      table,
      columns: [first, ...rest],
      values: [...values],
      format: "JSONEachRow",
      ...(signal ? { abort_signal: signal } : {}),
      clickhouse_settings: {
        input_format_defaults_for_omitted_fields: 1,
        ...(deduplicationToken ? { insert_deduplication_token: deduplicationToken } : {}),
        ...(background
          ? { async_insert: 1, wait_for_async_insert: 0 }
          : {
              async_insert: 0,
              deduplicate_blocks_in_dependent_materialized_views: 1,
              parallel_view_processing: 1,
            }),
      },
    });
  }

  async insertJsonLines({ table, body, deduplicationToken, signal }: InsertJsonLinesParams) {
    const url = new URL(this.config.url);

    url.search = new URLSearchParams({
      database: this.config.database,
      query: `INSERT INTO ${table} FORMAT JSONEachRow`,
      date_time_input_format: "best_effort",
      input_format_defaults_for_omitted_fields: "1",
      input_format_skip_unknown_fields: "0",
      insert_deduplication_token: deduplicationToken,
      async_insert: "0",
      deduplicate_blocks_in_dependent_materialized_views: "1",
      parallel_view_processing: "1",
    }).toString();

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "content-encoding": "zstd",
        "x-clickhouse-user": this.config.username,
        "x-clickhouse-key": this.config.password,
      },
      body: new Uint8Array(await Bun.zstdCompress(body, { level: 1 })),
      signal: AbortSignal.any([
        signal,
        AbortSignal.timeout((this.config.limits.maxExecutionTime + 5) * 1000),
      ]),
    });

    if (!response.ok) {
      throw parseError(await response.text());
    }

    await response.arrayBuffer();
  }

  async columnNames(table: string): Promise<string[]> {
    const result = await this.client.query({
      query: `SELECT * FROM ${table} LIMIT 0`,
    });

    const { meta } = await result.json<{ meta?: { name: string }[] }>();
    return (meta ?? []).map((column) => column.name);
  }
}
