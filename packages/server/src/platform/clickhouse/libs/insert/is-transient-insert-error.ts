import { ClickHouseError } from "@clickhouse/client";

import { PARTITION_LIMIT_MESSAGE, TRANSIENT_ERROR_TYPES } from "./constants";
import { TableShapeError } from "./table-shape-error";

export const isTransientInsertError = (error: unknown) => {
  if (!(error instanceof ClickHouseError)) {
    return !(error instanceof TableShapeError);
  }

  return (
    error.type !== undefined &&
    TRANSIENT_ERROR_TYPES.has(error.type) &&
    !error.message.includes(PARTITION_LIMIT_MESSAGE)
  );
};
