import { createCache } from "../../../cache";
import type { QueryParameters, Row } from "../../clickhouse-connection";
import type { TelemetryContext } from "../../types";
import { ReadCache } from "../read-cache";

interface TelemetryRead {
  parameters: QueryParameters | undefined;
  sql: string;
}

export const createTestTelemetryContext = (respond: (read: TelemetryRead) => Row[]) => {
  const reads: TelemetryRead[] = [];

  const read = (sql: string, parameters?: QueryParameters) => {
    reads.push({ sql, parameters });
    return Promise.resolve(respond({ sql, parameters }));
  };

  const context: TelemetryContext = {
    cache: new ReadCache({ cache: createCache({ namespace: "test" }), clickhouse: { read } }),
    clickhouse: { read },
  };

  return { context, reads };
};
