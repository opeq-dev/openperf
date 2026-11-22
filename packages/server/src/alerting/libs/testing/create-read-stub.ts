import { vi } from "vite-plus/test";

import type { ClickhouseConnection, QueryParameters, Row } from "../../../platform/clickhouse";

export const createReadStub = (rows: Row[]) => {
  const read = vi.fn<(sql: string, parameters?: QueryParameters) => Promise<Row[]>>(() =>
    Promise.resolve(rows),
  );

  const clickhouse: Pick<ClickhouseConnection, "read"> = {
    read: async <T extends Row>(sql: string, parameters?: QueryParameters) =>
      (await read(sql, parameters)).filter((row): row is T => typeof row === "object"),
  };

  return { read, clickhouse };
};
