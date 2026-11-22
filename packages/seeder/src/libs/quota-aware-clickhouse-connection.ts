import { ClickhouseConnection, type QueryParameters, type Row } from "@openperf/server/clickhouse";

import { QUOTA_RETRY_ATTEMPTS, QUOTA_RETRY_MS } from "./constants";

const isQuotaError = (error: unknown) =>
  error instanceof Error &&
  [error.message, error.cause instanceof Error ? error.cause.message : ""].some((message) =>
    message.includes("QUOTA_EXCEEDED"),
  );

const withQuotaRetry = async <T>(run: () => Promise<T>, attempt = 1): Promise<T> => {
  try {
    return await run();
  } catch (error) {
    if (!isQuotaError(error) || attempt >= QUOTA_RETRY_ATTEMPTS) {
      throw error;
    }

    await Bun.sleep(QUOTA_RETRY_MS);
    return withQuotaRetry(run, attempt + 1);
  }
};

export class QuotaAwareClickhouseConnection extends ClickhouseConnection {
  override async command(query: string, parameters?: QueryParameters) {
    await withQuotaRetry(() => super.command(query, parameters));
  }

  override read<T extends Row = Row>(sql: string, parameters?: QueryParameters): Promise<T[]> {
    return withQuotaRetry(() => super.read<T>(sql, parameters));
  }

  override async insert(params: Parameters<ClickhouseConnection["insert"]>[0]) {
    await withQuotaRetry(() => super.insert(params));
  }

  override columnNames(table: string): Promise<string[]> {
    return withQuotaRetry(() => super.columnNames(table));
  }
}
