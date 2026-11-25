import { type ClickhouseConnection, isTransientInsertError } from "../../../platform/clickhouse";
import type { LaneSink } from "./types";

interface CreateClickhouseSinkParams {
  connection: Pick<ClickhouseConnection, "insertJsonLines">;
  table: string;
}

export const createClickhouseSink = ({
  connection,
  table,
}: CreateClickhouseSinkParams): LaneSink => ({
  isRejection: (error) => !isTransientInsertError(error),
  write: ({ body, signal, token }) =>
    connection.insertJsonLines({ table, body, signal, deduplicationToken: token }),
});
